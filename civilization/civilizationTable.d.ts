import Advance from '@civ-clone/core-science/Advance';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Government from '@civ-clone/core-government/Government';
import Leader from '@civ-clone/core-civilization/Leader';
/** What a civilization is good at: each has two. */
export type CivilizationTrait =
  | 'agricultural'
  | 'commercial'
  | 'expansionist'
  | 'industrious'
  | 'militaristic'
  | 'religious'
  | 'scientific'
  | 'seafaring';
export type CultureGroup =
  | 'american'
  | 'asian'
  | 'european'
  | 'mediterranean'
  | 'middle-eastern';
/** A civilization as the rules list it. */
export interface CivilizationEntry {
  civilization: typeof Civilization;
  leader: typeof Leader;
  traits: [CivilizationTrait, CivilizationTrait];
  /** The advances it starts with. */
  advances: (typeof Advance)[];
  /** The government its computer player prefers, and the one it never takes. */
  favours: typeof Government;
  shuns: typeof Government;
  /** How ready its computer player is to fight, from -2 to 2. */
  aggression: number;
  /** Those of its own culture group think a little better of it. */
  cultureGroup: CultureGroup;
}
/** Every civilization, in the order the game lists them. */
export declare const civilizationTable: CivilizationEntry[];
/** What the rules say of `civilization`, or `null` for one from another set. */
export declare const civilizationEntry: (
  civilization: typeof Civilization
) => CivilizationEntry | null;
export default civilizationTable;
