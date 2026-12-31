import { Game } from '@civ-clone/core-game';
import TerrainChanged from '@civ-clone/core-world/Rules/TerrainChanged';
/** A forest that goes leaves what was under it, whatever the shared order to clear one makes of the tile. */
export declare const getRules: (game: Game) => TerrainChanged[];
export default getRules;
