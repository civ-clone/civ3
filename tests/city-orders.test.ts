import { Rifleman, Settlers, Swordman, Warrior, Workers } from '../unit/Units';
import { Communism, Despotism, Monarchy } from '../government/Governments';
import { DraftCitizen, HurryWithCitizens } from '../city-orders/PlayerActions';
import { DraftUnhappiness, HurryUnhappiness } from '../city-orders/Yields';
import { Forest, Plains } from '../world/Terrains';
import City from '@civ-clone/core-city/City';
import { Disband } from '../unit/Actions';
import { Barracks } from '../city-improvement/CityImprovements';
import { Nationalism } from '../science/Advances';
import Player from '@civ-clone/core-player/Player';
import { Production } from '../world/Yields';
import { Pyramids } from '../wonder/Wonders';
import { citizensFor, hurryWithCitizens } from '../city-orders/lib/hurry';
import {
  CityStrain,
  cityStrains,
  formerStrains,
} from '../city-orders/CityStrain';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import draft from '../city-orders/lib/draft';
import { expect } from 'chai';
import { getRules as strainYield } from '../city-orders/Rules/City/yield';
import { rankOf } from '../unit/lib/rank';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { setUp } from './lib/game';

const offered = (player: Player, Type: any): any[] =>
    player.actions().filter((action: any) => action instanceof Type),
  build = (game: any, city: City, Item: any): any => {
    const cityBuild = game.cityBuilds.getByCity(city);

    cityBuild.build(Item);

    return cityBuild;
  },
  unhappy = (game: any, city: City, Type: any): number =>
    reduceYield(
      strainYield(game).flatMap((rule: any) =>
        rule.validate(city) ? rule.process(city) : []
      ),
      Type
    );

describe('hurrying with citizens', function (): void {
  this.timeout(20000);

  it('should cost a citizen for every 20 shields missing, and twice as many with an empty box', (): void => {
    expect(citizensFor(59, false)).to.equal(3);
    expect(citizensFor(60, true)).to.equal(6);
  });

  it('should finish a unit, and be held against the city for 20 turns a citizen', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      city = addCity(player, 5, 5, 4),
      cityBuild = build(game, city, Warrior);

    game.playerGovernments.getByPlayer(player).set(new Despotism());
    cityBuild.add(new Production(1));

    const [action] = offered(player, HurryWithCitizens);

    expect(action.citizens()).to.equal(1);
    expect(hurryWithCitizens(city, game)).to.equal(true);
    expect(cityBuild.remaining()).to.equal(0);
    expect(game.cityGrowth.getByCity(city).size()).to.equal(3);
    expect(unhappy(game, city, HurryUnhappiness)).to.equal(1);

    const strain = game.extension(cityStrains).getByCity(city)!;

    for (let turn = 0; turn < 20; turn++) {
      strain.pass();
    }

    expect(unhappy(game, city, HurryUnhappiness)).to.equal(0);
  });

  it('should not spend more than half the city, nor be for Wonders, nor for every government', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      city = addCity(player, 5, 5, 3),
      government = game.playerGovernments.getByPlayer(player);

    government.set(new Despotism());
    build(game, city, Settlers);
    expect(offered(player, HurryWithCitizens).length).to.equal(0);

    game.cityGrowth.getByCity(city).grow();
    game.cityGrowth.getByCity(city).grow();
    game.cityGrowth.getByCity(city).grow();
    expect(offered(player, HurryWithCitizens).length).to.equal(1);

    government.set(new Monarchy());
    expect(offered(player, HurryWithCitizens).length).to.equal(0);
    government.set(new Communism());
    expect(offered(player, HurryWithCitizens).length).to.equal(1);
  });
});

describe('drafting', function (): void {
  this.timeout(20000);

  it('should make a conscript of the best that can be drafted, from a city, as often as the government says', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      city = addCity(player, 5, 5, 7);

    game.playerGovernments.getByPlayer(player).set(new Monarchy());
    expect(offered(player, DraftCitizen).length).to.equal(0);

    game.playerResearch.getByPlayer(player).addAdvance(Nationalism);
    game.cityGrowth.getByCity(city).grow();
    game.cityGrowth.getByCity(city).grow();

    const [action] = offered(player, DraftCitizen);

    expect(action.unit()).to.equal(Rifleman);

    // Barracks make no veterans of them.
    game.cityImprovements.register(new Barracks(city, game.rules));

    const unit = draft(city, game)!;

    expect(unit instanceof Rifleman).to.equal(true);
    expect(rankOf(unit, game)).to.equal(0);
    expect(unit.hitPoints()).to.eql([2, 2]);
    expect(game.cityGrowth.getByCity(city).size()).to.equal(8);
    expect(unhappy(game, city, DraftUnhappiness)).to.equal(1);
    draft(city, game);
    draft(city, game);
    expect(game.cityGrowth.getByCity(city).size()).to.equal(7);
  });
});

describe('shields a city is given', function (): void {
  this.timeout(20000);

  it('should be a quarter of a unit disbanded there', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      city = addCity(player, 5, 5, 3),
      cityBuild = build(game, city, Settlers),
      unit = new Swordman(null, player, city.tile(), game.rules),
      order = unit
        .actions(city.tile())
        .find((action) => action instanceof Disband)!;

    expect((order as Disband).production()).to.equal(7);
    unit.action(order);
    expect(cityBuild.progress().value()).to.equal(7);
  });

  it('should be 10 from a forest, once', async (): Promise<void> => {
    const { game, player, addCity, at } = await setUp((x, y) =>
        x === 7 && y === 5 ? Forest : Plains
      ),
      city = addCity(player, 5, 5, 3),
      cityBuild = build(game, city, Settlers),
      tile = at(7, 5);

    // Not by the world growing warmer, over soldiers.
    new Warrior(null, player, tile, game.rules);
    tile.setTerrain(new Plains());
    expect(cityBuild.progress().value()).to.equal(0);

    new Workers(null, player, tile, game.rules);
    tile.setTerrain(new Forest());
    tile.setTerrain(new Plains());
    expect(cityBuild.progress().value()).to.equal(10);
    tile.setTerrain(new Forest());
    tile.setTerrain(new Plains());
    expect(cityBuild.progress().value()).to.equal(10);
  });
});

describe('games saved before the strain moved', (): void => {
  it('should have what was held under the old name go in with the rest', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      city = addCity(player, 5, 5, 4),
      strain = new CityStrain(city);

    strain.hurry(20);
    // As one from before there was propaganda.
    Object.assign(strain, { _swayed: undefined, _swayedTurns: undefined });
    game.extension(formerStrains).register(strain);

    expect(game.extension(formerStrains).entries()).to.eql([]);
    expect(unhappy(game, city, HurryUnhappiness)).to.equal(1);

    for (let turn = 0; turn < 20; turn++) {
      game.rules.process(TurnStart, player);
    }

    expect(game.extension(cityStrains).getByCity(city)).to.equal(null);
  });
});
