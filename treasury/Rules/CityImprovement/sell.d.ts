import { PendingEffectRegistry } from '@civ-clone/core-pending-effect';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { Turn } from '@civ-clone/core-turn-based-game/Turn';
import City from '@civ-clone/core-city/City';
import Sell from '@civ-clone/core-treasury/Rules/Sell';
import Sold from '@civ-clone/core-treasury/Rules/Sold';
/**
 * Recorded in the save on a city that has sold a building, with the turn it sold on, so a game loaded mid-turn still
 *  refuses a second sale that turn. It is a status, not a debt: no handler is registered for it, and it's never
 *  discharged. The city's next sale replaces it and its destruction removes it. It stays with a city that changes hands.
 */
export declare const SOLD = 'civ3-treasury:sold';
/** The turn `city` last sold an improvement on, from its record, or `null` if it hasn't. */
export declare const soldOn: (
  city: City,
  pendingEffects?: PendingEffectRegistry
) => number | null;
/** What a building sells for, of its cost: no source has the number, so it is what disbanding a unit gives in shields. */
export declare const SOLD_FOR: number;
/** One building a city a turn, and never a Wonder. */
export declare const getRules: (
  ruleRegistry?: RuleRegistry,
  turn?: Turn,
  pendingEffects?: PendingEffectRegistry
) => (Sell | Sold)[];
export default getRules;
