import { battleOdds, fight, roundChance } from '../unit/lib/rounds';
import { lossOf, lostOf } from '../city/lib/corruption';
import { END_YEAR, victoryBonus } from '../game-end/lib/scoring';
import { expect } from 'chai';
import { facesOf } from '../city-happiness/lib/luxuries';
import { priceOf } from '../science/lib/cost';
import { yearOf } from '../game-year/Rules/Turn/year';
import { unitGold } from '../treasury/lib/unitUpkeep';

// Worked examples, by hand from the published formulas, of the sums the rules are made of.

describe('battles', (): void => {
  const odds = (
    attack: number,
    attackerHitPoints: number,
    defence: number,
    defenderHitPoints: number
  ): number =>
    battleOdds(
      { strength: attack, hitPoints: attackerHitPoints },
      { strength: defence, hitPoints: defenderHitPoints }
    );

  it('should give each round to the attacker by its share of the strengths', (): void => {
    expect(roundChance(3, 2.7)).to.be.closeTo(0.526, 0.001);
    expect(roundChance(0, 1)).to.equal(0);
    expect(roundChance(1, 0)).to.equal(1);
  });

  it('should give a Swordsman its known odds against a fortified Spearman', (): void => {
    // On grassland, regular and then veteran, and in a walled town.
    expect(odds(3, 3, 2.7, 3)).to.be.closeTo(0.549, 0.001);
    expect(odds(3, 4, 2.7, 3)).to.be.closeTo(0.704, 0.001);
    expect(odds(3, 3, 3.7, 3)).to.be.closeTo(0.403, 0.001);
  });

  it('should cost the loser of each round a hit point, until one side has none', (): void => {
    const rolls = [0.9, 0.1, 0.9, 0.1, 0.1],
      fought = fight(
        { strength: 1, hitPoints: 3 },
        { strength: 1, hitPoints: 3 },
        () => rolls.shift()!
      );

    expect(fought).to.deep.equal({
      attackerWon: true,
      attackerDamage: 2,
      defenderDamage: 3,
    });
    expect(rolls).to.have.length(0);
  });

  it('should win as often as the odds say', (): void => {
    // A fixed sequence, so that the count never changes.
    let seed = 1;

    const random = (): number => {
        seed = (seed * 48271) % 2147483647;

        return seed / 2147483647;
      },
      attacker = { strength: 3, hitPoints: 4 },
      defender = { strength: 2.7, hitPoints: 3 };

    let won = 0;

    for (let battle = 0; battle < 20000; battle++) {
      won += fight(attacker, defender, random).attackerWon ? 1 : 0;
    }

    expect(won / 20000).to.be.closeTo(battleOdds(attacker, defender), 0.015);
  });
});

describe('research prices', (): void => {
  const price = (cost: number, knownBy: number, civilizations = 8): number =>
    priceOf({ cost, techRate: 240, factor: 10, civilizations, knownBy });

  it('should be the cost at the world size, less for each who knows it', (): void => {
    expect(price(28, 0)).to.equal(672);
    expect(price(28, 2)).to.equal(576);
    expect(price(3, 0)).to.equal(72);
  });
});

describe('corruption', (): void => {
  const city = {
    distance: 12,
    furthest: 50,
    rank: 5,
    optimal: 18,
    helpers: 0,
    limit: 0.9,
  };

  it('should grow with the distance and with the cities nearer the capital', (): void => {
    expect(lossOf(city)).to.be.closeTo(0.379, 0.001);
    expect(lostOf(10, lossOf(city))).to.equal(4);
  });

  it('should be less with a Courthouse', (): void => {
    const helped = lossOf({ ...city, helpers: 1, optimal: 23, limit: 0.8 });

    expect(helped).to.be.closeTo(0.229, 0.001);
    expect(lostOf(10, helped)).to.equal(2);
  });

  it('should always leave a city one, except under Anarchy', (): void => {
    expect(lostOf(1, 0.9)).to.equal(0);
    expect(lostOf(2, 0.9)).to.equal(1);
    expect(lostOf(0, 0.9)).to.equal(0);
    expect(lostOf(5, 1)).to.equal(5);
  });
});

describe('luxuries', (): void => {
  const faces = (kinds: number, hasMarketplace: boolean): number =>
    Array.from({ length: kinds }, (_, index) =>
      facesOf(index + 1, hasMarketplace)
    ).reduce((total, face) => total + face, 0);

  it('should make a face a kind, and more of each with a Marketplace', (): void => {
    expect(faces(4, false)).to.equal(4);
    expect(faces(4, true)).to.equal(6);
    expect(faces(8, true)).to.equal(20);
  });
});

describe('unit upkeep', (): void => {
  it('should cost gold for the units over the free ones, and never less than nothing', (): void => {
    const units = (count: number) => new Array(count).fill(null);

    expect(unitGold({ each: 2, free: 10, paidFor: units(14) })).to.equal(8);
    expect(unitGold({ each: 2, free: 10, paidFor: units(9) })).to.equal(0);
    expect(unitGold({ each: 0, free: Infinity, paidFor: [] })).to.equal(0);
  });
});

describe('winning', (): void => {
  it('should be worth more the sooner it comes and the harder the level', (): void => {
    expect(victoryBonus(1950, 0)).to.equal(100);
    expect(victoryBonus(1950, 4)).to.equal(500);
    expect(victoryBonus(END_YEAR, 4)).to.equal(0);
  });
});

describe('the calendar', (): void => {
  it('should run from 4000 BC to 2050 AD in 540 turns, ever slower', (): void => {
    [
      [0, -4000],
      [25, -2750],
      [50, -1750],
      [60, -1500],
      [90, -750],
      [140, 250],
      [240, 1250],
      [340, 1750],
      [440, 1950],
      [540, 2050],
    ].forEach(([passed, year]) =>
      expect(yearOf(passed + 1), `after ${passed} turns`).to.equal(year)
    );
  });
});
