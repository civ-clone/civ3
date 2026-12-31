import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** The food a city that can grow has to spare each turn, where its tiles have it: a citizen's, if one stops working. */
export declare const GROWS_WITH = 2;
/** What a shield is worth beside a tile's trade. */
export declare const SHIELD = 2;
/**
 * Puts those of `city`'s citizens who work the land where they do the most good: with food enough to grow, or only to feed
 *  it once it can't grow for want of an Aqueduct or a Hospital, unless it riots, as an
 *  Entertainer to calm it has to be fed; and beyond that where they make the most shields and trade.
 *  Placed for food first, as a person's are to begin with, they'd never make the shields for one.
 */
export declare const workTiles: (
  city: City,
  game: Pick<
    Game,
    | 'cityGrowth'
    | 'cityImprovements'
    | 'playerResearch'
    | 'landMasses'
    | 'playerWorlds'
    | 'rules'
    | 'terrainFeatures'
    | 'workedTiles'
  >
) => void;
export default workTiles;
