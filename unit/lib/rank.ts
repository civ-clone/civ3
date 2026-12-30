import { Conscript, Elite, Veteran } from '../UnitImprovements';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';

/** A unit's rank, from 0: conscript, regular, veteran, elite. */
export type Rank = 0 | 1 | 2 | 3;

export const CONSCRIPT = 0;
export const REGULAR = 1;
export const VETERAN = 2;
export const ELITE = 3;

/** The hit points of each rank, before a unit type's own extra ones. */
export const rankHitPoints = [2, 3, 4, 5];

/** How often a win raises each rank to the next, before anything changes it: an elite is as high as they go. */
export const promotionChances = [1 / 2, 1 / 4, 1 / 8, 0];

export const rankOf = (
  unit: Unit,
  { unitImprovements }: Pick<Game, 'unitImprovements'>
): Rank => {
  const improvements = unitImprovements.getByUnit(unit),
    has = (Improvement: Function): boolean =>
      improvements.some((improvement) => improvement instanceof Improvement);

  return has(Elite)
    ? ELITE
    : has(Veteran)
    ? VETERAN
    : has(Conscript)
    ? CONSCRIPT
    : REGULAR;
};

export default rankOf;
