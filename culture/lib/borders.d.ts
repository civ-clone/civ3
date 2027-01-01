import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
export type BordersGame = Pick<
  Game,
  | 'cities'
  | 'engine'
  | 'extension'
  | 'goodyHuts'
  | 'playerWorlds'
  | 'rules'
  | 'workedTiles'
>;
/** What a city's borders first grow at, and how many times more each time after. */
export declare const FIRST_EXPANSION = 10;
export declare const BORDER_FACTOR = 10;
export declare const HIGHEST_LEVEL = 5;
/** Ocean is only ever claimed this near a city. */
export declare const OCEAN_RANK = 2;
/** How many times the borders of a city with `culture` have grown. */
export declare const borderLevel: (culture: number) => number;
/** What a city with `culture` needs for its borders to grow again, or `null` when they never will. */
export declare const nextExpansion: (culture: number) => number | null;
/** Whether anybody has made any culture in `city`: its owner, or whoever held it before. */
export declare const hasCulture: (
  city: City,
  game: Pick<Game, 'extension'>
) => boolean;
export declare const cultureOf: (
  city: City,
  game: Pick<Game, 'extension'>
) => number;
/** The tiles as many rings from `centre` as a city whose borders have grown `level` times claims, each with its ring. */
export declare const claimedFrom: (
  centre: Tile,
  level: number
) => [Tile, number][];
/**
 * Which city each tile belongs to: the one it is fewest rings from, then the one with more culture, then the older. A
 *  tile nobody claims between two of one civilization's, across it from corner to corner, is theirs too.
 */
export declare const claims: (
  game: BordersGame,
  founded?: City
) => Map<Tile, City>;
/** Works out every border again, and has what changed take effect. */
export declare const drawBorders: (game: BordersGame, founded?: City) => void;
export default drawBorders;
