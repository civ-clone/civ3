import { AbandonCity, RazeCity } from '../city-orders/PlayerActions';
import { abandon, canRaze, raze, takenFrom } from '../city-orders/lib/raze';
import ChoiceMeta from '@civ-clone/core-client/ChoiceMeta';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import { GreatLibrary } from '../wonder/Wonders';
import { Revolt } from '@civ-clone/base-territory/Revolt';
import { attitudeReasons } from '../diplomacy/lib/attitude';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import OnePartLayout from '../spaceship/OnePartLayout';
import { Palace } from '../city-improvement/CityImprovements';
import { Spaceship } from '@civ-clone/core-spaceship/Spaceship';
import { Warrior } from '../unit/Units';
import { expect } from 'chai';
import { foreigners } from '../culture/Foreigners';
import { nationOf } from '../unit/lib/nationOf';
import { setUp } from './lib/game';

/** A person, who answers `answer` when asked. */
class Person extends Client {
  asked: string[] = [];
  answer: any = null;

  chooseFromList(meta: ChoiceMeta<any>): Promise<any> {
    this.asked.push(meta.key());

    return Promise.resolve(this.answer);
  }
}

describe('razing a city', function (): void {
  this.timeout(20000);

  const settle = (): Promise<void> =>
      new Promise((resolve) => setTimeout(resolve, 0)),
    start = async () => {
      const setting = await setUp(),
        { game, player, enemy, addCity } = setting,
        person = new Person(player),
        told: any[][] = [];

      addCity(player, 2, 2);
      addCity(enemy, 12, 18);
      game.clients.unregister(...game.clients.getBy('player', player));
      game.clients.register(person);
      ['city:razed', 'city:deserted', 'city:destroyed'].forEach((event) =>
        game.engine.on(event, (city: City, ...rest: any[]) =>
          told.push([event, city, ...rest])
        )
      );

      return {
        ...setting,
        person,
        told,
        size: (city: City): number => game.cityGrowth.getByCity(city).size(),
        culture: (city: City, points: number): void => {
          const store = game.extension(cultureStores).forCity(city);

          store.add(points - store.value());
        },
        there: (city: City) => game.units.getByTile(city.tile()),
        reasons: (): string[] =>
          attitudeReasons(game, enemy, player).map(({ cause }) => cause),
      };
    };

  it('should take a citizen from a city, but not the last where there is any culture', async (): Promise<void> => {
    const { addCity, culture, enemy, player, size } = await start(),
      [larger, cultured, plain] = [
        addCity(enemy, 5, 5, 4),
        addCity(enemy, 5, 9),
        addCity(enemy, 5, 13),
      ];

    culture(cultured, 1);
    [larger, cultured, plain].forEach((city) => city.capture(player));
    expect(size(larger)).to.equal(3);
    expect(size(cultured)).to.equal(1);
    expect(cultured.destroyed()).to.equal(false);
    expect(plain.destroyed()).to.equal(true);
  });

  it('should have a city’s first owner take it back as it is', async (): Promise<void> => {
    const { addCity, culture, enemy, player } = await start(),
      city = addCity(player, 5, 5, 2);

    addCity(player, 5, 14);
    city.capture(enemy);
    culture(city, 0);
    expect(city.destroyed()).to.equal(false);
    city.capture(player);
    expect(city.destroyed()).to.equal(false);
  });

  it('should be asked of a person, and put half of who is left to work', async (): Promise<void> => {
    const { addCity, enemy, game, person, player, reasons, there, told } =
        await start(),
      city = addCity(enemy, 5, 5, 6);

    person.answer = true;
    city.capture(player);
    expect(city.destroyed()).to.equal(false);
    await settle();
    expect(person.asked).to.eql(['city.raze']);
    expect(city.destroyed()).to.equal(true);
    expect(there(city).map((unit) => unit.constructor.name)).to.eql([
      'Workers',
      'Workers',
    ]);
    expect(
      there(city).every(
        (unit) =>
          unit.player() === player &&
          nationOf(unit, game) === enemy &&
          unit.moves().value() === 0
      )
    ).to.equal(true);
    expect(told.map(([event]) => event)).to.eql([
      'city:destroyed',
      'city:razed',
    ]);
    expect(told[1].slice(2)).to.eql([player, enemy, 2]);
    expect(reasons()).to.include('razed-our-city');
  });

  it('should be theirs to do until the turn ends, whatever they said', async (): Promise<void> => {
    const { addCity, enemy, game, person, player } = await start(),
      city = addCity(enemy, 5, 5, 6),
      offered = (Type: any): boolean =>
        player
          .actions()
          .some((action) => action instanceof Type && action.value() === city);

    expect(canRaze(city, game)).to.equal(false);
    person.answer = false;
    city.capture(player);
    await settle();
    expect(city.destroyed()).to.equal(false);
    expect(takenFrom(city, game) === enemy).to.equal(true);
    // One just taken is razed, with all that brings, and not only left.
    expect([offered(RazeCity), offered(AbandonCity)]).to.eql([true, false]);
    expect(abandon(city, game)).to.equal(false);
    game.turn.increment();
    expect([offered(RazeCity), offered(AbandonCity)]).to.eql([false, true]);
  });

  it('should not be asked about a city that came over by itself', async (): Promise<void> => {
    const { addCity, enemy, game, person, player } = await start(),
      city = addCity(enemy, 5, 5, 6);

    city.capture(player, new Revolt());
    await settle();
    expect(person.asked).to.eql([]);
    expect(canRaze(city, game)).to.equal(false);
  });

  it('should be done by a computer player with a city that would only go back', async (): Promise<void> => {
    const { addCity, at, culture, enemy, game, player } = await start(),
      near = addCity(player, 4, 5, 6),
      far = addCity(player, 9, 9, 6),
      wonder = addCity(player, 5, 12, 6);

    addCity(player, 5, 16);
    culture(addCity(player, 6, 7), 100);
    new GreatLibrary(wonder, game.rules);
    // Not beside a city of its own.
    addCity(enemy, 10, 9);
    [near, far, wonder].forEach((city) => city.capture(enemy));
    expect([near, far, wonder].map((city) => city.destroyed())).to.eql([
      true,
      false,
      false,
    ]);
    expect(game.units.getByTile(at(4, 5)).length).to.equal(2);
  });

  it('should make nobody work, nor be held against anybody, when it is abandoned', async (): Promise<void> => {
    const { addCity, game, player, reasons, there, told } = await start(),
      city = addCity(player, 5, 5, 6);

    expect(abandon(city, game)).to.equal(true);
    expect(there(city)).to.eql([]);
    expect(told.map(([event]) => event)).to.eql([
      'city:destroyed',
      'city:deserted',
    ]);
    expect(reasons()).not.to.include('razed-our-city');
    // The last can't be left.
    expect(abandon(game.cities.getByPlayer(player)[0], game)).to.equal(false);
  });

  it('should leave the units made there, wherever they are', async (): Promise<void> => {
    const { addCity, at, enemy, game, player } = await start(),
      [left, taken] = [addCity(player, 5, 5, 6), addCity(enemy, 9, 9, 6)],
      [ours, theirs] = [
        new Warrior(left, player, at(2, 2), game.rules),
        new Warrior(taken, enemy, at(12, 18), game.rules),
      ];

    abandon(left, game);
    taken.capture(player);
    expect(raze(taken, game)).to.equal(true);
    expect([ours, theirs].map((unit) => unit.destroyed())).to.eql([
      false,
      false,
    ]);
    expect([ours, theirs].map((unit) => unit.city())).to.eql([null, null]);
  });

  it('should move the capital of who abandons it, and lose them their ship', async (): Promise<void> => {
    const { addCity, game, player } = await start(),
      capital = addCity(player, 5, 5, 6),
      largest = addCity(player, 9, 9, 4);

    game.cityImprovements
      .entries()
      .filter((building) => building instanceof Palace)
      .filter((building) => building.city().player() === player)
      .forEach((building) => game.cityImprovements.unregister(building));
    new Palace(capital, game.rules);

    const ship = new Spaceship(player, new OnePartLayout() as any, game.rules);

    // One with a part, as one with none has nothing to lose.
    ship.activeParts = () => [{}] as any;
    game.spaceships.register(ship);
    abandon(capital, game);
    expect(
      game.cityImprovements
        .entries()
        .filter((building) => building instanceof Palace)
        .map((building) => building.city())
        .filter((city) => city.player() === player && !city.destroyed())
    ).to.eql([largest]);
    expect(ship.successful()).to.equal(false);
  });

  it('should put to work whoever most of them are', async (): Promise<void> => {
    const { addCity, enemy, game, player, there } = await start(),
      city = addCity(player, 5, 5, 9);

    city.capture(enemy);
    city.capture(player);
    // A few of the enemy's stayed.
    game.extension(foreigners).forPlayer(city, enemy).setCitizens(2);
    expect(raze(city, game)).to.equal(true);
    expect(there(city).length).to.be.greaterThan(0);
    expect(
      there(city).every((unit) => nationOf(unit, game) === player)
    ).to.equal(true);
  });

  it('should be held against them by who they took it from, not by who had it before', async (): Promise<void> => {
    const { addCity, addPlayer, enemy, game, person, player } = await start(),
      third = addPlayer(),
      city = addCity(enemy, 5, 5, 8);

    addCity(third, 9, 2);
    city.capture(third);
    city.capture(player);
    expect(takenFrom(city, game) === third).to.equal(true);
    // One that comes over by itself wasn't taken.
    person.answer = false;
    city.capture(enemy, new Revolt());
    expect(takenFrom(city, game)).to.equal(null);
    city.capture(player);
    city.transfer(third);
    expect(takenFrom(city, game)).to.equal(null);
  });

  it('should not be asked of somebody with nothing else, nor done once the turn is over', async (): Promise<void> => {
    const { addCity, enemy, game, person, player } = await start(),
      city = addCity(enemy, 5, 5, 6);

    person.answer = true;
    city.capture(player);
    game.turn.increment();
    await settle();
    expect(city.destroyed()).to.equal(false);
    expect(raze(city, game)).to.equal(false);

    const other = addCity(enemy, 9, 9, 6);

    game.cities
      .getByPlayer(player)
      .forEach((own) => game.cities.unregister(own));
    person.asked = [];
    other.capture(player);
    await settle();
    expect(person.asked).to.eql([]);
    expect(canRaze(other, game)).to.equal(false);
  });

  it('should not cost who takes a tiny capital their own ship', async (): Promise<void> => {
    const { addCity, enemy, game, player } = await start(),
      tiny = addCity(enemy, 5, 5),
      [ours, theirs] = [player, enemy].map((owner) => {
        const ship = new Spaceship(
          owner,
          new OnePartLayout() as any,
          game.rules
        );

        ship.activeParts = () => [{}] as any;
        game.spaceships.register(ship);

        return ship;
      });

    new Palace(tiny, game.rules);
    tiny.capture(player);
    expect(tiny.destroyed()).to.equal(true);
    expect([ours, theirs].map((ship) => ship.successful())).to.eql([
      null,
      false,
    ]);
  });
});
