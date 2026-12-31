import { Game } from '@civ-clone/core-game';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
/** What a forest can stand on, the likeliest first. */
export declare const forestGround: (typeof Terrain)[];
/** The terrain of `forestGround` that `terrain` is, or `null`. */
export declare const groundOf: (terrain: Terrain) => typeof Terrain | null;
/**
 * What is under the forest on `tile`: what it was planted on. One that was always there stands on Plains, as the manual
 *  has it, but on Tundra where that's all the open land next to it. The game's own maps say for each tile, and ours don't.
 */
export declare const beneathForest: (
  tile: Tile,
  game: Pick<Game, 'extension'>
) => typeof Terrain;
export default beneathForest;
