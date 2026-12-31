import {
  Anarchy,
  Communism,
  Democracy,
  Despotism,
  Fascism,
  Feudalism,
  Monarchy,
  Republic,
} from './Governments';
import {
  Communism as CommunismAdvance,
  Democracy as DemocracyAdvance,
  Fascism as FascismAdvance,
  Feudalism as FeudalismAdvance,
  Monarchy as MonarchyAdvance,
  TheRepublic,
} from '../science/Advances';
import Advance from '@civ-clone/core-science/Advance';
import Government from '@civ-clone/core-government/Government';

/** How much a government loses to corruption and waste, from least to most; Communism shares it between its cities. */
export type CorruptionLevel =
  | 'minimal'
  | 'nuisance'
  | 'problematic'
  | 'rampant'
  | 'catastrophic'
  | 'communal';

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
export const governmentTable: GovernmentEntry[] = [
  {
    government: Anarchy,
    corruption: 'catastrophic',
    hurriesWith: 'nothing',
    warWeariness: 'none',
    freeUnits: [0, 0, 0],
    allUnitsFree: true,
    unitCost: 1,
    militaryPolice: 0,
    draft: 0,
    workRate: 0.5,
    assimilation: 1,
    tilePenalty: true,
  },
  {
    government: Despotism,
    corruption: 'rampant',
    hurriesWith: 'citizens',
    warWeariness: 'none',
    freeUnits: [4, 4, 4],
    unitCost: 1,
    militaryPolice: 2,
    draft: 2,
    workRate: 1,
    assimilation: 1,
    tilePenalty: true,
  },
  {
    government: Monarchy,
    advance: MonarchyAdvance,
    corruption: 'problematic',
    hurriesWith: 'gold',
    warWeariness: 'none',
    freeUnits: [2, 4, 8],
    unitCost: 1,
    militaryPolice: 3,
    draft: 2,
    workRate: 1,
    assimilation: 2,
  },
  {
    government: Communism,
    advance: CommunismAdvance,
    corruption: 'communal',
    hurriesWith: 'citizens',
    warWeariness: 'none',
    freeUnits: [6, 6, 6],
    unitCost: 1,
    militaryPolice: 4,
    draft: 2,
    workRate: 1,
    assimilation: 4,
  },
  {
    government: Republic,
    advance: TheRepublic,
    corruption: 'nuisance',
    hurriesWith: 'gold',
    warWeariness: 'low',
    freeUnits: [1, 3, 4],
    unitCost: 2,
    militaryPolice: 0,
    draft: 1,
    workRate: 1,
    assimilation: 2,
    commerceBonus: true,
  },
  {
    government: Democracy,
    advance: DemocracyAdvance,
    corruption: 'minimal',
    hurriesWith: 'gold',
    warWeariness: 'high',
    freeUnits: [0, 0, 0],
    unitCost: 1,
    militaryPolice: 0,
    draft: 1,
    workRate: 1.5,
    assimilation: 4,
    commerceBonus: true,
  },
  {
    government: Fascism,
    advance: FascismAdvance,
    corruption: 'nuisance',
    hurriesWith: 'citizens',
    warWeariness: 'none',
    freeUnits: [4, 7, 10],
    unitCost: 1,
    militaryPolice: 4,
    draft: 2,
    workRate: 2,
    assimilation: 2,
    resettles: true,
    xenophobic: true,
  },
  {
    government: Feudalism,
    advance: FeudalismAdvance,
    corruption: 'problematic',
    hurriesWith: 'citizens',
    warWeariness: 'low',
    freeUnits: [5, 2, 1],
    unitCost: 3,
    militaryPolice: 3,
    draft: 2,
    workRate: 1,
    assimilation: 3,
  },
];

const byGovernment = new Map<typeof Government, GovernmentEntry>(
  governmentTable.map((entry) => [entry.government, entry])
);

/**
 * What the rules say of `government`, a government or its class; Anarchy's for `null` (a player with none yet), and for
 *  one the table doesn't have.
 */
export const governmentEntry = (
  government: Government | typeof Government | null
): GovernmentEntry =>
  (government === null
    ? undefined
    : byGovernment.get(
        (typeof government === 'function'
          ? government
          : government.constructor) as typeof Government
      )) ?? governmentTable[0];

export default governmentTable;
