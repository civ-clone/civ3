import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether anybody in the world has ever built what lets everybody make nuclear weapons, even if it is lost since. */
export declare const nuclearWeaponsAllowed: ({
  cityImprovements,
  wonders,
}: Pick<Game, 'cityImprovements' | 'wonders'>) => boolean;
/** How far `unit`'s warhead reaches, in tiles: 0 for a unit without one. */
export declare const nuclearRange: (unit: Unit) => number;
/**
 * Whether `unit` may be sent at `tile`: within its reach, at a city its player knows of or units it can see, of somebody
 *  it is at war with.
 */
export declare const isNuclearTarget: (
  unit: Unit,
  tile: Tile,
  game: Game
) => boolean;
/** Everywhere `unit` may be sent now. */
export declare const nuclearTargets: (unit: Unit, game: Game) => Tile[];
/** How likely a missile sent at `tile` is to be stopped, by the defence of whoever holds it. */
export declare const stoppedChance: (
  unit: Unit,
  tile: Tile,
  game: Game
) => number;
/** Whether `unit`, a missile sent at `tile`, is stopped: the same answer for every rule that asks. */
export declare const isStopped: (unit: Unit, tile: Tile, game: Game) => boolean;
