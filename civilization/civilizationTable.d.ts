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
/** A sort of thing a computer player's cities can favour building. */
export type BuildPreference =
  | 'offence'
  | 'defence'
  | 'artillery'
  | 'settlers'
  | 'workers'
  | 'naval'
  | 'air'
  | 'growth'
  | 'production'
  | 'happiness'
  | 'science'
  | 'wealth'
  | 'trade'
  | 'exploration'
  | 'culture';
/** What the rules need to know of a civilization. */
export interface CivilizationProfile {
  civilization: typeof Civilization;
  traits: [CivilizationTrait, CivilizationTrait];
  /** The advances it starts with. */
  advances: (typeof Advance)[];
  /** The government its computer player likes to see others have, and share, and the one it can't abide in them. */
  favours: typeof Government;
  shuns: typeof Government;
  /** How ready its computer player is to fight, from -2 to 2: as its leader is, where this doesn't say. */
  aggression?: number;
  /** What its computer player's cities build sooner than others would: nothing, where this doesn't say. */
  builds?: BuildPreference[];
  /** Those of its own culture group think a little better of it. */
  cultureGroup: CultureGroup;
}
/** A civilization as the rules list it. */
export interface CivilizationEntry extends CivilizationProfile {
  leader: typeof Leader;
  aggression: number;
}
/** Every civilization, in the order the game lists them. */
export declare const civilizationTable: CivilizationEntry[];
/**
 * Tells the rules what they need to know of an add-on's civilizations, which it registers with a game itself. The rules'
 *  own stay as they are.
 */
export declare const addCivilizations: (
  profiles: CivilizationProfile[]
) => void;
/** What the rules say of `civilization`, or `null` for one they've not been told of. */
export declare const civilizationEntry: (
  civilization: typeof Civilization
) => CivilizationProfile | null;
export default civilizationTable;
