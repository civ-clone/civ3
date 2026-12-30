import { levels } from '../../difficulty/data/levels';

/** The year the game ends in. */
export const END_YEAR = 2050;

/** The year the game ends in, at every level. */
export const endYear = (): number => END_YEAR;

/** How many years before the end the leader is warned. */
export const RETIREMENT_WARNING_YEARS = 20;

/** What winning in `year` adds to a score at `level`: more the sooner it comes. */
export const victoryBonus = (year: number, level: number): number =>
  Math.max(0, END_YEAR - year) * (level + 1);

/** A rating out of about 100 for a score, taking the level out of it again. */
export const rating = (score: number, level: number): number =>
  Math.floor(score / (20 * (Math.min(level, levels.length - 1) + 1)));
