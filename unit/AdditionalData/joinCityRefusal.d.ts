import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import { Game } from '@civ-clone/core-game';
import { JoinCityGame } from '../Rules/Unit/canJoinCity';
export type JoinCityRefusal = {
  reason: 'too-large';
  size: number;
};
/** Why a unit in one of its player's cities isn't offered to join it, or `null` when there is nothing to explain. */
export declare const getAdditionalData: (
  game: JoinCityGame & Pick<Game, 'cities'>
) => AdditionalData[];
export default getAdditionalData;
