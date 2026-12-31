import {
  SneakAttack,
  SneakCaptureCity,
  SneakMove,
  SneakPillage,
} from '../Actions';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { haveSignedPeace } from '../../diplomacy/lib/signedPeace';

type SneakAction = SneakAttack | SneakCaptureCity | SneakMove | SneakPillage;

/**
 * What an order that breaks the peace would end, where it is one that the two never signed: civilizations are at peace
 *  from the day they meet. `null` for one they did sign, which every game has words for, and which costs more to break.
 */
export const STANDING_PEACE = 'standing-peace';

export const getAdditionalData = (
  game: Pick<Game, 'interactions'>
): AdditionalData[] =>
  [SneakAttack, SneakCaptureCity, SneakMove, SneakPillage].map(
    (Action) =>
      new AdditionalData(
        Action,
        'treaty',
        (action: SneakAction): string | null => {
          const enemy: Player | undefined = action.enemy();

          return enemy !== undefined &&
            haveSignedPeace(game, action.unit().player(), enemy)
            ? null
            : STANDING_PEACE;
        }
      )
  );

export default getAdditionalData;
