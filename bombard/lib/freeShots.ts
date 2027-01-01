import { hitChance, defenceAgainst } from './targets';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { countedEachTurn } from '@civ-clone/base-unit-orders/countedEachTurn';
import { isAircraft } from './aircraft';
import { isLandUnitAtSea } from '@civ-clone/base-unit-orders/sleepAboard';
import { unitEntry } from '../../unit/unitTable';

/** How often each unit has fired in defence of its tile this turn. */
export const freeShots = countedEachTurn('civ3-unit:free-shots');

/**
 * Before a battle, one of those with guns on `defender`'s tile, besides it, fires on `attacker`: once a turn each, and
 *  never at the last hit point. Returns how many hit points it takes.
 */
export const freeShot = (
  attacker: Unit,
  defender: Unit,
  game: Game
): number => {
  if (attacker.hitPoints()[0] <= 1) {
    return 0;
  }

  // One that isn't said to fire any shots fires none.
  const strengthOf = (unit: Unit): number =>
      unitEntry(unit)?.bombard?.rate === 0
        ? 0
        : unitEntry(unit)?.bombard?.strength ?? 0,
    [gun] = game.units
      .getByTile(defender.tile())
      .filter(
        (unit: Unit): boolean =>
          unit !== defender &&
          unit.player() === defender.player() &&
          !isAircraft(unit) &&
          // Guns aboard a ship are cargo.
          !isLandUnitAtSea(unit) &&
          strengthOf(unit) > 0 &&
          freeShots.of(unit, game) === 0
      )
      .sort((a: Unit, b: Unit): number => strengthOf(b) - strengthOf(a));

  if (gun === undefined) {
    return 0;
  }

  freeShots.add(gun, game);

  return game.rng() <
    hitChance(strengthOf(gun), defenceAgainst(gun, attacker, game))
    ? 1
    : 0;
};

export default freeShot;
