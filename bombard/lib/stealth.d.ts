import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * Whom `unit` can pick out of a stack on `tile` to attack, one of each type: the one that stands up to it least. None
 *  unless it has a stealth attack and sees more than one enemy there, as there is nothing to pick from otherwise.
 */
export declare const stealthTargets: (
  unit: Unit,
  tile: Tile,
  game: Game
) => Unit[];
/** The one of `targets` whose type is called `name`, or the first if nobody is named. None if they have gone. */
export declare const pickTarget: (
  targets: Unit[],
  name?: unknown
) => Unit | null;
export declare const aimOf: (unit: Unit) => Unit | null;
/** Does `attack` with `unit`'s aim on `target`, or nothing without one. */
export declare const aiming: (
  unit: Unit,
  target: Unit | null,
  attack: () => void
) => void;
