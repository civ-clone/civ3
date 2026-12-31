import { PollutionGame } from '../lib/pollution';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
/** How much the city pollutes, so a renderer can show it without knowing the rule. */
export declare const getAdditionalData: (
  game: PollutionGame
) => AdditionalData[];
export default getAdditionalData;
