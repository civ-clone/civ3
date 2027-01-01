import { Artillery, Galley, Infantry, Settlers, Warrior } from '../unit/Units';
import { Barracks, Temple } from '../city-improvement/CityImprovements';
import {
  canMobilise,
  isMobilised,
  mobilise,
} from '../mobilisation/lib/mobilise';
import declareWar, { makePeace } from '../diplomacy/lib/declareWar';
import { endPeace } from '../unit/lib/breakPeace';
import { makesOneMore } from '../world/lib/makesOneMore';
import { Mobilise } from '../mobilisation/PlayerActions';
import { CeremonialBurial, Nationalism } from '../science/Advances';
import { Monarchy } from '../government/Governments';
import Player from '@civ-clone/core-player/Player';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import { Mine } from '../world/TileImprovements';
import Culture from '@civ-clone/base-yield-culture/Culture';
import Tile from '@civ-clone/core-world/Tile';
import Yield from '@civ-clone/core-yield/Yield';
import { cityHeritages } from '../culture/CityHeritage';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { isFightingUnit } from '../mobilisation/lib/military';
import { Contact } from '../diplomacy/Interactions';
import { setUp } from './lib/game';

describe('mobilisation', function (): void {
  this.timeout(20000);

  const start = async () => {
    const setting = await setUp(),
      { addCity, game, player } = setting,
      city = addCity(player, 5, 5, 3, true),
      told: [string, Player][] = [];

    ['player:mobilised', 'player:demobilised'].forEach((event) =>
      game.engine.on(event, (who: Player) => told.push([event, who]))
    );
    game.playerResearch.getByPlayer(player).addAdvance(Nationalism);

    return {
      ...setting,
      city,
      told,
      sum: (yields: Yield[], Type: typeof Yield): number =>
        yields
          .filter((made) => made instanceof Type)
          .reduce((total, made) => total + made.value(), 0),
    };
  };

  it('should need Nationalism, and no war', async (): Promise<void> => {
    const { enemy, game, player, told } = await start(),
      offered = (who: Player) =>
        who.actions().some((action) => action instanceof Mobilise);

    expect([canMobilise(player, game), offered(player)]).to.eql([true, true]);
    expect([canMobilise(enemy, game), offered(enemy)]).to.eql([false, false]);
    expect(mobilise(enemy, game)).to.equal(false);
    expect(mobilise(player, game)).to.equal(true);
    expect(mobilise(player, game)).to.equal(false);
    expect(offered(player)).to.equal(false);
    expect(told).to.eql([['player:mobilised', player]]);
  });

  it('should have only what is for war be started, and what is under way be finished', async (): Promise<void> => {
    const { city, game, player } = await start(),
      build = game.cityBuilds.getByCity(city),
      can = (Item: any): boolean =>
        build.available().some((item) => item.item() === Item);

    game.playerResearch.getByPlayer(player).addAdvance(CeremonialBurial);
    expect([Barracks, Temple, Settlers].map(can)).to.eql([true, true, true]);
    build.build(Temple as any);
    mobilise(player, game);
    expect([Barracks, Temple, Settlers].map(can)).to.eql([true, false, true]);
    expect(build.building()?.item() === Temple).to.equal(true);
    build.progress().set(build.cost().value());
    build.check();
    expect(
      game.cityImprovements
        .getByCity(city)
        .some((building) => building instanceof Temple)
    ).to.equal(true);
  });

  it('should have each tile that makes a shield make one more for a unit that fights', async (): Promise<void> => {
    const { at, city, game, player, sum } = await start(),
      build = game.cityBuilds.getByCity(city),
      [mined, plain, sea] = [at(6, 5), at(5, 6), at(14, 5)],
      made = (Item: any): number[] => {
        build.build(Item);

        return [mined, plain, sea].map((tile: Tile) =>
          sum(city.tileYields(tile), Production)
        );
      };

    new Mine(mined, game.rules);
    // Despotism would take the third back.
    game.playerGovernments.getByPlayer(player).set(new Monarchy());
    expect(made(Warrior)).to.eql([2, 1, 0]);
    mobilise(player, game);
    expect(made(Warrior)).to.eql([3, 2, 0]);
    expect(made(Settlers)).to.eql([2, 1, 0]);
    expect(made(Barracks)).to.eql([2, 1, 0]);
  });

  it('should halve the culture of its cities', async (): Promise<void> => {
    const { city, game, player, sum } = await start();

    new Temple(city, game.rules);
    expect(
      game.extension(cityHeritages).getByCity(city)!.builtIn('Temple')
    ).not.to.equal(null);

    const before = sum(city.yields(), Culture);

    expect(before).to.be.greaterThan(1);
    mobilise(player, game);
    expect(sum(city.yields(), Culture)).to.equal(Math.floor(before / 2));
  });

  it('should tell who fights from who works, explores or carries', (): void => {
    expect(
      [Infantry, Artillery, Settlers, Galley].map((Type) =>
        isFightingUnit(Type as any)
      )
    ).to.eql([true, true, false, false]);
  });

  it('should end with the peace that ends a war begun by an attack', async (): Promise<void> => {
    const { game, enemy, player } = await start(),
      dependencies = dependenciesOf(game);

    // What they were at war over is settled; then one attacks the other.
    makePeace(dependencies, player, enemy);
    mobilise(player, game);
    makePeace(dependencies, player, enemy);
    expect(isMobilised(player, game)).to.equal(true);
    endPeace(player, enemy, game.interactions);
    expect(isMobilised(player, game)).to.equal(true);
    makePeace(dependencies, player, enemy);
    expect(isMobilised(player, game)).to.equal(false);
  });

  it('should add to a golden age, whatever the government takes', async (): Promise<void> => {
    const { sum } = await start(),
      tile: Yield[] = [new Production(2, 'mine')],
      despotism = { is: () => true } as any;

    makesOneMore(Production, 'golden age', tile, despotism);
    expect(sum(tile, Production)).to.equal(2);
    makesOneMore(Production, 'mobilisation', tile, despotism);
    expect(sum(tile, Production)).to.equal(3);
  });

  it('should last until a peace is signed with anybody, or an enemy is no more', async (): Promise<void> => {
    const { addCity, addPlayer, enemy, game, player, told } = await start(),
      third = addPlayer(),
      dependencies = dependenciesOf(game);

    addCity(third, 9, 2);
    mobilise(player, game);
    // Meeting somebody new isn't signing anything.
    game.interactions.register(new Contact(player, third, game.rules));
    expect(isMobilised(player, game)).to.equal(true);
    declareWar(dependencies, player, third);
    expect(isMobilised(player, game)).to.equal(true);
    makePeace(dependencies, player, third);
    expect(isMobilised(player, game)).to.equal(false);
    expect(told.map(([event]) => event)).to.eql([
      'player:mobilised',
      'player:demobilised',
    ]);

    mobilise(player, game);
    game.rules.process(Defeated, third, null);
    expect(isMobilised(player, game)).to.equal(true);
    game.rules.process(Defeated, enemy, null);
    expect(isMobilised(player, game)).to.equal(false);
  });
});
