import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** The tiles `player` sees now: those in sight of its units and Outposts, and those next to its cities. */
export declare const inSight: (
  player: Player,
  {
    cities,
    tileImprovements,
    units,
  }: Pick<Game, 'cities' | 'tileImprovements' | 'units'>
) => Set<Tile>;
/** Whether `player` sees `tile` now: `inSight`, for one tile. */
export declare const canSee: (
  player: Player,
  tile: Tile,
  {
    cities,
    tileImprovements,
    units,
  }: Pick<Game, 'cities' | 'tileImprovements' | 'units'>
) => boolean;
export default inSight;
