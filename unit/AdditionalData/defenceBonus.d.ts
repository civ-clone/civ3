import { StrengthGame } from '../Rules/Unit/strength';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
export type DefenceBonus = {
    /** All of them together. */
    multiplier: number;
    sources: {
        name: string;
        multiplier: number;
    }[];
};
/** What the unit's defence is multiplied by where it stands, from the rule its battles use, or `null` for nothing. */
export declare const getAdditionalData: (game: StrengthGame) => AdditionalData[];
export default getAdditionalData;
