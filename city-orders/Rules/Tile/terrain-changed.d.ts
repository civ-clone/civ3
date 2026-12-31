import { Game } from '@civ-clone/core-game';
import TerrainChanged from '@civ-clone/core-world/Rules/TerrainChanged';
/** The first time a tile's forest is cleared, by those at work on it, their nearest city has its shields. */
export declare const getRules: (game: Game) => TerrainChanged[];
export default getRules;
