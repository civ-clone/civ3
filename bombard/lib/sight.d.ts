import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
export type SightGame = Pick<
  Game,
  'cities' | 'strategyNotes' | 'tileImprovements' | 'turn' | 'units'
>;
/** The tiles `player` sees now: those in sight of its units and Outposts, those its aircraft looked at this turn, those of the
 *  units in plans it stole this turn, and those next to its cities. */
export declare const inSight: (
  player: Player,
  { cities, strategyNotes, tileImprovements, turn, units }: SightGame
) => Set<Tile>;
/** Whether `player` sees `tile` now: `inSight`, for one tile. */
export declare const canSee: (
  player: Player,
  tile: Tile,
  { cities, strategyNotes, tileImprovements, turn, units }: SightGame
) => boolean;
export default inSight;
