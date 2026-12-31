import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** The tiles `player` sees now: those in sight of its units, and those next to its cities. */
export declare const inSight: (
  player: Player,
  { cities, units }: Pick<Game, 'cities' | 'units'>
) => Set<Tile>;
export default inSight;
