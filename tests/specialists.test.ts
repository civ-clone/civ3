import { CivilEngineer, Policeman } from '../city/Specialists';
import { Nationalism, ReplaceableParts } from '../science/Advances';
import {
  Happiness,
  PopulationUnhappiness,
  Production,
} from '../city-happiness/Yields';
import { Corruption, Trade, Waste } from '../city/Yields';
import Effect from '@civ-clone/core-rule/Effect';
import Priority from '@civ-clone/core-rule/Priority';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Capitalization, Library } from '../city-improvement/CityImprovements';
import { Peace } from '../diplomacy/Declarations';
import { Warrior } from '../unit/Units';
import { availableSpecialists } from '@civ-clone/base-city-lifecycle/lib/assignWorkers';
import { citizenSummary } from '../city-happiness/lib/calculateCitizenState';
import { countOf } from '../city/lib/specialists';
import { expect } from 'chai';
import { foreigners } from '../culture/Foreigners';
import { homesickIn } from '../culture/Rules/City/homeland';
import moodsOf from '../city-happiness/lib/moods';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { Hills, Sea } from '../world/Terrains';
import { setUp } from './lib/game';

describe('specialists', function (): void {
  this.timeout(20000);

  const kinds = (city: City, game: Game): string[] =>
      availableSpecialists(city, game.availableSpecialists, game.rules).map(
        ({ name }) => name
      ),
    total = (city: City, YieldType: any): number =>
      reduceYield(city.yields(), YieldType);

  it('should have Policemen and Civil Engineers once their advances are known', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      city = addCity(player, 5, 5),
      research = game.playerResearch.getByPlayer(player),
      first = ['Entertainer', 'TaxCollector', 'Scientist'];

    expect(kinds(city, game)).to.eql(first);
    research.addAdvance(Nationalism);
    expect(kinds(city, game)).to.eql([...first, 'Policeman']);
    research.addAdvance(ReplaceableParts);
    expect(kinds(city, game)).to.eql([...first, 'Policeman', 'CivilEngineer']);
  });

  it('should win back what is lost with a Policeman, and never more', async (): Promise<void> => {
    const { game, player, addCity } = await setUp((x) =>
      x < 14 ? Hills : Sea
    );

    // What the land gives isn't counted in a game of a test's own.
    game.rules.register(
      new YieldRule(
        'test:city/yield/given',
        new Priority(0),
        new Effect(() => [new Production(20), new Trade(20)])
      )
    );

    addCity(player, 2, 5);

    const city = addCity(player, 12, 15, 6),
      losses = (): number[] =>
        [Corruption, Waste].map((YieldType) =>
          Math.abs(total(city, YieldType))
        ),
      lost = losses();

    expect(lost[1]).to.be.greaterThan(1);

    game.specialists.register(new Policeman(city));

    expect(losses()).to.eql(lost.map((value) => Math.max(0, value - 1)));

    game.specialists.register(
      ...Array.from({ length: 20 }, () => new Policeman(city))
    );

    expect(losses()).to.eql([0, 0]);
  });

  it('should have a Civil Engineer help with a building and not with a unit', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      city = addCity(player, 5, 5, 3),
      build = game.cityBuilds.getByCity(city);

    build.build(Warrior as any);

    const before = total(city, Production);

    game.specialists.register(new CivilEngineer(city));
    expect(countOf(city, CivilEngineer, game)).to.equal(1);
    expect(total(city, Production)).to.equal(before);

    (build as any)._building = null;
    game.playerResearch
      .getByPlayer(player)
      .addAdvance(require('../science/Advances').Literature);
    build.build(Library as any);
    expect(total(city, Production)).to.equal(before + 2);

    // Nor with Wealth, which is nothing to build.
    (build as any)._building = null;
    build.build(Capitalization as any);
    expect(total(city, Production)).to.equal(before);
  });
});

describe('unhappiness', function (): void {
  this.timeout(20000);

  it('should come of war with their own people to those who are foreign and do not resist', async (): Promise<void> => {
    const { game, player, enemy, addCity, addPlayer } = await setUp(),
      city = addCity(player, 5, 5, 6),
      people = game.extension(foreigners).forPlayer(city, enemy),
      neutral = game.extension(foreigners).forPlayer(city, addPlayer());

    people.setCitizens(3);
    people.setResisting(1);
    neutral.setCitizens(2);

    expect(homesickIn(city, game)).to.equal(2);

    game.interactions.register(new Peace(player, enemy, game.rules) as any);

    expect(homesickIn(city, game)).to.equal(0);
  });

  it('should be made up for before anybody is happy, when there is more of it than there are citizens', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      city = addCity(player, 5, 5, 3),
      moods = (unhappy: number, happy: number): number[] =>
        citizenSummary(
          moodsOf(
            city,
            [new PopulationUnhappiness(unhappy), new Happiness(happy)],
            game
          )
        );

    // The city's one entertainer or worker aside, all three are at work.
    expect(moods(3, 3)).to.eql([1, 1, 1]);
    expect(moods(5, 3)).to.eql(moods(3, 1));
    expect(moods(9, 3)).to.eql(moods(3, 0));
  });
});
