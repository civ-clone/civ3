import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Game from '@civ-clone/core-game/Game';
/**
 * What an order that breaks the peace would end, where it is one that the two never signed: civilizations are at peace
 *  from the day they meet. `null` for one they did sign, which every game has words for, and which costs more to break.
 */
export declare const STANDING_PEACE = 'standing-peace';
export declare const getAdditionalData: (
  game: Pick<Game, 'interactions'>
) => AdditionalData[];
export default getAdditionalData;
