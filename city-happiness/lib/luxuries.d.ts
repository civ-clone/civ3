import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
/** The kinds of luxury `city` is joined to, by the trade network. */
export declare const luxuriesOf: (
  city: City,
  game: Game
) => (typeof TerrainFeature)[];
/** How many happy faces the `nth` kind of luxury makes (from 1): one, or with a Marketplace 1, 1, 2, 2, 3, 3 and so on. */
export declare const facesOf: (nth: number, hasMarketplace: boolean) => number;
/** Each kind of luxury `city` has, and the happy faces it makes. */
export declare const luxuryFaces: (
  city: City,
  game: Game
) => [Resource: typeof TerrainFeature, faces: number][];
export default luxuryFaces;
