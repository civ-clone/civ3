import {
  SneakAttack,
  SneakCaptureCity,
  SneakMove,
  SneakPillage,
} from '../Actions';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';

/**
 * What an order that breaks the peace would end. Civilizations are at peace from the day they meet, whether or not they
 *  have ever signed anything, so this is all that can be said of any of them.
 */
export const STANDING_PEACE = 'standing-peace';

export const getAdditionalData = (): AdditionalData[] =>
  [SneakAttack, SneakCaptureCity, SneakMove, SneakPillage].map(
    (Action) =>
      new AdditionalData(Action, 'treaty', (): string => STANDING_PEACE)
  );

export default getAdditionalData;
