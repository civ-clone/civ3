import { GrowthGame } from '../lib/growthLimit';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
/** What the city needs before it can grow past its size, so a renderer can say so. `null` when nothing holds it back. */
export declare const getAdditionalData: (game: GrowthGame) => AdditionalData[];
export default getAdditionalData;
