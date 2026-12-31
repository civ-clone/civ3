import Effect from '@civ-clone/core-rule/Effect';
import Year from '@civ-clone/core-game-year/Rules/Year';

/** The year of the first turn: 4000 BC. */
export const START_YEAR = -4000;

/** How many turns take how many years each, one after another. */
export const calendar: [turns: number, years: number][] = [
  [25, 50],
  [25, 40],
  [40, 25],
  [50, 20],
  [100, 10],
  [100, 5],
  [100, 2],
  [Infinity, 1],
];

/** The year of `turn`, the first being 1. */
export const yearOf = (turn: number): number => {
  let left = Math.max(0, turn - 1),
    year = START_YEAR;

  for (const [turns, years] of calendar) {
    const passed = Math.min(left, turns);

    year += passed * years;
    left -= passed;

    if (left === 0) {
      break;
    }
  }

  return year;
};

export const getRules = (): Year[] => [
  new Year('civ3-game-year:turn/year/calendar', new Effect(yearOf)),
];

export default getRules;
