import Advance from '@civ-clone/core-science/Advance';
import Government from '@civ-clone/core-government/Government';
/** How much a government loses to corruption and waste, from least to most; Communism shares it between its cities. */
export type CorruptionLevel = 'minimal' | 'nuisance' | 'problematic' | 'rampant' | 'catastrophic' | 'communal';
/** A government as the rules list it. */
export interface GovernmentEntry {
    government: typeof Government;
    /** The advance that allows it: none for Despotism, and for Anarchy, which is never chosen. */
    advance?: typeof Advance;
    corruption: CorruptionLevel;
    /** What hurries production: nothing, citizens or gold. */
    hurriesWith: 'nothing' | 'citizens' | 'gold';
    /** How unhappy a war makes its people. */
    warWeariness: 'none' | 'low' | 'high';
    /** How many units a town, a city and a metropolis each keep for nothing. */
    freeUnits: [town: number, city: number, metropolis: number];
    /** Whether every unit is kept for nothing. */
    allUnitsFree?: boolean;
    /** What each unit beyond those costs a turn, in gold. */
    unitCost: number;
    /** How many units in a city each keep one citizen content. */
    militaryPolice: number;
    /** How many citizens a city can draft a turn. */
    draft: number;
    /** How fast its workers work, against the usual. */
    workRate: number;
    /** The chance, in percent, that each foreign citizen of a city takes its nationality in a turn. */
    assimilation: number;
    /** Whether cities lose people as it begins. */
    resettles?: boolean;
    /** Whether only a city where its own nationality are half the people makes culture. */
    xenophobic?: boolean;
    /** One more commerce on a tile that has any. */
    commerceBonus?: boolean;
    /** One less of anything a tile makes over 2 of. */
    tilePenalty?: boolean;
}
/** Every government, in the order the game lists them. */
export declare const governmentTable: GovernmentEntry[];
/**
 * What the rules say of `government`, a government or its class; Anarchy's for `null` (a player with none yet), and for
 *  one the table doesn't have.
 */
export declare const governmentEntry: (government: Government | typeof Government | null) => GovernmentEntry;
export default governmentTable;
