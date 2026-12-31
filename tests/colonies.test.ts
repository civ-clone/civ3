import { Catapult, Settlers, Spearman, Workers } from '../unit/Units';
import Colony from '../colonies/Colony';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import FoundColony from '../colonies/FoundColony';
import { Contact } from '../diplomacy/Interactions';
import { JoinCity } from '../unit/Actions';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import { Road } from '../world/TileImprovements';
import { Wine } from '../world/TerrainFeatures';
import drawBorders from '../culture/lib/borders';
import { expect } from 'chai';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { networkOf } from '../resources/lib/network';
import { setUp } from './lib/game';
import { targetsOn } from '../bombard/lib/targets';

describe('colonies, and joining cities', function (): void {
  this.timeout(20000);

  it('should bring in what lies in nobody’s land, by road, until borders reach it', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp(),
      home = addCity(player, 3, 5),
      site = at(8, 5);

    game.terrainFeatures.unregister(...game.terrainFeatures.entries());
    [site, at(8, 9), at(3, 6)].forEach((tile) =>
      game.terrainFeatures.register(new Wine(tile.terrain()))
    );
    drawBorders(game);

    const offered = (x: number, y: number): any =>
        new Workers(null, player, at(x, y), game.rules)
          .actions(at(x, y))
          .find((action) => action instanceof FoundColony),
      wine = (): number => {
        game.turn.increment();

        return networkOf(game).sources(home, Wine);
      },
      found = offered(8, 5);

    expect(offered(3, 6) === undefined).to.equal(true);
    expect(offered(7, 7) === undefined).to.equal(true);

    [4, 5, 6, 7, 8].forEach((x) => new Road(at(x, 5), game.rules));

    const before = wine();

    found.perform();
    expect(found.unit().destroyed()).to.equal(true);
    expect(wine()).to.equal(before + 1);
    expect(offered(8, 5) === undefined).to.equal(true);

    game.rules.process(End, game.turn);
    expect(
      game.tileImprovements.getByTile(site).some((i) => i instanceof Colony)
    ).to.equal(true);

    addCity(enemy, 9, 5);
    drawBorders(game);
    expect(holderOf(site) === enemy).to.equal(true);
    game.rules.process(End, game.turn);
    expect(
      game.tileImprovements.getByTile(site).some((i) => i instanceof Colony)
    ).to.equal(false);
  });

  it('should be given up when there is nothing left there, or nobody to have it', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp();

    addCity(player, 3, 5);
    game.terrainFeatures.unregister(...game.terrainFeatures.entries());

    [at(8, 3), at(8, 7), at(8, 11)].forEach((tile) =>
      game.terrainFeatures.register(new Wine(tile.terrain()))
    );

    const colonies = [
        new Colony(at(8, 3), player, game.rules),
        new Colony(at(8, 7), player, game.rules),
        new Colony(at(8, 11), enemy, game.rules),
      ],
      left = (): boolean[] =>
        colonies.map((colony) =>
          game.tileImprovements.entries().includes(colony)
        );

    game.rules.process(End, game.turn);
    expect(left()).to.deep.equal([true, true, true]);

    game.terrainFeatures.unregister(
      ...game.terrainFeatures.getByTerrain(at(8, 3).terrain())
    );
    game.players.unregister(enemy);
    game.rules.process(End, game.turn);
    expect(left()).to.deep.equal([false, true, false]);
  });

  it('should be pillaged by a partner only by breaking the peace, and fired on in war', async (): Promise<void> => {
    const { game, player, enemy, at, addCity, addPlayer } = await setUp(),
      third = addPlayer();

    addCity(player, 3, 5);
    [at(8, 5), at(8, 9)].forEach((tile) =>
      game.terrainFeatures.register(new Wine(tile.terrain()))
    );
    game.interactions.register(
      new Contact(player, third, game.rules),
      new Peace(player, third, game.rules) as any
    );
    new Colony(at(8, 5), third, game.rules);
    new Colony(at(8, 9), enemy, game.rules);

    const pillages = (x: number, y: number): string[] =>
        new Spearman(null, player, at(x, y), game.rules)
          .actions(at(x, y))
          .map((action) => action.constructor.name)
          .filter((name) => /Pillage/.test(name)),
      gun = new Catapult(null, player, at(7, 8), game.rules);

    expect(pillages(8, 5)).to.deep.equal(['SneakPillage']);
    expect(pillages(8, 9)).to.deep.equal(['Pillage']);
    expect(targetsOn(gun, at(8, 5), game)).to.deep.equal([]);
    expect(targetsOn(gun, at(8, 9), game).length).to.equal(1);
  });

  it('should add two people when Settlers join a city, and one when Workers do', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp(),
      size = (city: any): number => game.cityGrowth.getByCity(city).size(),
      join = (Type: typeof Settlers | typeof Workers, x: number): void => {
        const unit = new Type(null, player, at(x, 5), game.rules);

        unit.action(
          unit.actions(at(x, 5)).find((a) => a instanceof JoinCity) as any
        );
      },
      first = addCity(player, 3, 5, 2),
      second = addCity(player, 9, 5, 2),
      nearlyFull = addCity(player, 6, 5, 5);

    join(Settlers, 3);
    join(Workers, 9);
    expect([size(first), size(second)]).to.deep.equal([4, 3]);

    // Six is all there is room for, away from fresh water and without an Aqueduct.
    join(Settlers, 6);
    expect(size(nearlyFull)).to.equal(6);
  });
});
