import {
  PendingEffectRegistry,
  instance as pendingEffectRegistryInstance,
} from '@civ-clone/core-pending-effect';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  Turn,
  instance as turnInstance,
} from '@civ-clone/core-turn-based-game/Turn';
import {
  recordSale,
  saleValue,
  soldOn as soldOnTurn,
} from '@civ-clone/base-treasury/lib/sell';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Gold } from '../../Yields';
import Sell from '@civ-clone/core-treasury/Rules/Sell';
import Sold from '@civ-clone/core-treasury/Rules/Sold';
import { SmallWonder } from '../../../wonder/SmallWonders';
import SpendCost from '@civ-clone/core-treasury/SpendCost';
import Wonder from '@civ-clone/core-wonder/Wonder';

/**
 * Recorded in the save on a city that has sold a building, with the turn it sold on, so a game loaded mid-turn still
 *  refuses a second sale that turn. It is a status, not a debt: no handler is registered for it, and it's never
 *  discharged. The city's next sale replaces it and its destruction removes it. It stays with a city that changes hands.
 */
export const SOLD = 'civ3-treasury:sold';

/** The turn `city` last sold an improvement on, from its record, or `null` if it hasn't. */
export const soldOn = (
  city: City,
  pendingEffects: PendingEffectRegistry = pendingEffectRegistryInstance
): number | null => soldOnTurn(city, SOLD, pendingEffects);

/** What a building sells for, of its cost: no source has the number, so it is what disbanding a unit gives in shields. */
export const SOLD_FOR = 1 / 4;

/** One building a city a turn, and never a Wonder. */
export const getRules = (
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  turn: Turn = turnInstance,
  pendingEffects: PendingEffectRegistry = pendingEffectRegistryInstance
): (Sell | Sold)[] => [
  new Sell(
    'civ3-treasury:city-improvement/sell/value',
    new Criterion(
      (cityImprovement: CityImprovement): boolean =>
        !(cityImprovement instanceof Wonder) &&
        !(cityImprovement instanceof SmallWonder)
    ),
    new Criterion(
      (cityImprovement: CityImprovement): boolean =>
        soldOn(cityImprovement.city(), pendingEffects) !== turn.value()
    ),
    new Effect(
      (cityImprovement: CityImprovement): SpendCost =>
        new SpendCost(
          Gold,
          Math.floor(
            saleValue(Gold, ruleRegistry)(cityImprovement).value() * SOLD_FOR
          )
        )
    )
  ),

  // One record a city, replaced on each sale, so it never piles up.
  new Sold(
    'civ3-treasury:city-improvement/sold/once-a-turn',
    new Effect((cityImprovement: CityImprovement): void =>
      recordSale(cityImprovement.city(), SOLD, turn.value(), pendingEffects)
    )
  ),
];

export default getRules;
