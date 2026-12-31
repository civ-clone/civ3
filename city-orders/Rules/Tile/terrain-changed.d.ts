import { Game } from '@civ-clone/core-game';
import TerrainChanged from '@civ-clone/core-world/Rules/TerrainChanged';
/** The first time a tile's forest is cleared, by whoever has a unit there, their nearest city has its shields. */
export declare const getRules: (game: Game) => TerrainChanged[];
export default getRules;
