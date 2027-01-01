import { Spearman } from '../unit/Units';
import { getRules as turnStart } from '../culture/Rules/Player/turn-start';
import {
  Communism,
  Democracy,
  Despotism,
  Fascism,
  Monarchy,
  Republic,
} from '../government/Governments';
import { Deity, Monarch, Regent, Sid } from '../difficulty/Difficulties';
import { appealTo, resistanceTo } from '../government/lib/relations';
import {
  civilDisorder,
  leaderCelebration,
} from '../city-happiness/lib/cityStatus';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import AnarchyDuration from '@civ-clone/base-government-change/Rules/AnarchyDuration';
import Culture from '@civ-clone/base-yield-culture/Culture';
import Player from '@civ-clone/core-player/Player';
import { PendingEffect } from '@civ-clone/core-pending-effect';
import { Temple } from '../city-improvement/CityImprovements';
import {
  CIVIL_DISORDER,
  LEADER_CELEBRATION,
} from '../city-happiness/lib/cityStatus';
import { expect } from 'chai';
import { foreigners } from '../culture/Foreigners';
import { persuasion } from '../espionage/lib/propaganda';
import { setUp } from './lib/game';
import { standingOf } from '../culture/lib/standing';

describe('governments', function (): void {
  this.timeout(20000);

  const start = async () => {
    const setting = await setUp(),
      { game } = setting;

    return {
      ...setting,
      govern: (who: Player, government: any): void =>
        game.playerGovernments.getByPlayer(who).set(new government(game.rules)),
    };
  };

  it('should be resisted by the people of some more than others', (): void => {
    expect(resistanceTo(Monarchy, Democracy)).to.equal(5);
    expect(resistanceTo(Democracy, Monarchy)).to.equal(-5);
    expect(resistanceTo(Fascism, Communism)).to.equal(-10);
    expect(resistanceTo(Republic, Republic)).to.equal(0);
    expect(resistanceTo(class {}, Republic)).to.equal(0);
    expect(appealTo(Republic, Monarchy)).to.equal(10);
  });

  it('should have more of a taken city resist the government they like less', async (): Promise<void> => {
    const resisting = async (ours: any, theirs: any): Promise<number> => {
      const { game, player, enemy, addCity, govern, roll } = await start(),
        city = addCity(enemy, 5, 5, 4),
        [first] = standingOf(0, 0).resistance;

      addCity(enemy, 5, 12);
      govern(player, ours);
      govern(enemy, theirs);
      roll((first + 2) / 100);
      city.capture(player);

      return game.extension(foreigners).forPlayer(city, enemy).resisting();
    };

    expect(await resisting(Monarchy, Monarchy)).to.equal(0);
    expect(await resisting(Monarchy, Democracy)).to.equal(3);
  });

  it('should have them go on for longer too', async (): Promise<void> => {
    const left = async (theirs: any): Promise<number> => {
      const { game, player, enemy, addCity, govern, roll } = await start(),
        city = addCity(player, 5, 5, 4),
        [, continued] = standingOf(0, 0).resistance,
        people = game.extension(foreigners).forPlayer(city, enemy);

      addCity(enemy, 5, 12);
      govern(player, Monarchy);
      govern(enemy, theirs);
      people.setCitizens(3);
      people.setResisting(3);
      [1, 2, 3].forEach(
        () => new Spearman(null, player, city.tile(), game.rules)
      );
      roll((continued + 2) / 100);
      turnStart(game).forEach((rule: any) => rule.process(player));

      return people.resisting();
    };

    expect(await left(Monarchy)).to.equal(0);
    expect(await left(Democracy)).to.equal(3);
  });

  it('should cost each city people as Fascism begins, but never its last', async (): Promise<void> => {
    const { game, player, enemy, addCity, govern } = await start(),
      sizes = [1, 2, 6, 7, 12, 13].map((citizens, index) =>
        addCity(player, 1 + 2 * index, 5, citizens)
      ),
      theirs = addCity(enemy, 5, 12, 6),
      now = (): number[] =>
        sizes.map((city) => game.cityGrowth.getByCity(city).size());

    govern(player, Communism);
    expect(now()).to.eql([1, 2, 6, 7, 12, 13]);
    govern(player, Fascism);
    expect(now()).to.eql([1, 1, 5, 5, 10, 10]);
    // Not again, as it is set once more.
    govern(player, Fascism);
    expect(now()).to.eql([1, 1, 5, 5, 10, 10]);
    expect(game.cityGrowth.getByCity(theirs).size()).to.equal(6);
  });

  it('should make no culture under Fascism where most people are foreign', async (): Promise<void> => {
    const { game, player, enemy, addCity, govern } = await start(),
      city = addCity(player, 5, 5, 4),
      made = (): number =>
        city
          .yields()
          .filter((cityYield) => cityYield instanceof Culture)
          .reduce((total, cityYield) => total + cityYield.value(), 0),
      people = game.extension(foreigners).forPlayer(city, enemy);

    new Temple(city, game.rules);

    const usual = made();

    expect(usual).to.be.greaterThan(0);
    people.setCitizens(3);
    expect(made()).to.equal(usual);

    govern(player, Fascism);
    // It lost one of its four as Fascism began.
    game.cityGrowth.getByCity(city).grow();
    expect(made()).to.equal(0);
    people.setCitizens(2);
    expect(made()).to.equal(usual);
  });

  it('should keep a computer player in Anarchy no longer than its level has it', async (): Promise<void> => {
    const { game, player, roll } = await start(),
      longest = (level: any): number => {
        game.difficulty.set(level);

        return Math.min(
          ...(game.rules.process(
            AnarchyDuration,
            player,
            undefined as any
          ) as number[])
        );
      };

    roll(0.99);
    expect(longest(Regent)).to.equal(6);
    game.clients.register(new (class extends AIClient {})(player));
    expect(longest(Regent)).to.equal(6);
    expect(longest(Monarch)).to.equal(4);
    expect(longest(Deity)).to.equal(2);
    expect(longest(Sid)).to.equal(1);
  });

  it('should have propaganda listened to more in disorder, and less while celebrating', async (): Promise<void> => {
    const { game, player, enemy, addCity, govern } = await start(),
      town = addCity(enemy, 7, 12, 4),
      mood = (id: string): PendingEffect => {
        const effect = new PendingEffect(id, town, {});

        game.pendingEffects.register(effect);

        return effect;
      };

    govern(player, Despotism);
    govern(enemy, Despotism);

    const usual = persuasion(town, player, game),
      riot = mood(CIVIL_DISORDER);

    expect(civilDisorder(town, game.pendingEffects)).to.equal(riot);
    expect(persuasion(town, player, game)).to.equal(usual + 20);
    game.pendingEffects.unregister(riot);
    mood(LEADER_CELEBRATION);
    expect(leaderCelebration(town, game.pendingEffects)).not.to.equal(null);
    expect(persuasion(town, player, game)).to.equal(usual - 20);
  });
});
