import {
  BuildCost,
  buildCosts,
} from '@civ-clone/core-city-build/Rules/BuildCost';
import BuildCostModifier from '@civ-clone/core-city-build/Rules/BuildCostModifier';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import Buildable from '@civ-clone/core-city-build/Buildable';
import BuildingEntry from '../../BuildingEntry';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import { Palace } from '../../CityImprovements';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { buildingEntry } from '../../lib/buildings';
import describedBuilding from '../../lib/described';
import describedRule from '../../../unit/lib/describedRule';
import Description from '@civ-clone/core-rule/Description';
import { hasCivilizationTrait } from '../../../civilization/lib/hasCivilizationTrait';
import { worldSizeOf } from '../../../world/lib/worldSize';

/** The most a Palace costs. */
export const DEAREST_PALACE = 1000;

/**
 * What moving the Palace costs an empire of `cities` cities, where the world's size suits `optimal`: a hundred for each
 *  sixth of that number, between the rules' least and `DEAREST_PALACE`.
 */
export const palaceCost = (
  cities: number,
  optimal: number,
  least: number
): number =>
  Math.min(
    DEAREST_PALACE,
    Math.max(least, Math.floor((cities * 6) / optimal) * 100)
  );

/** What each in `table` costs, with what it does that no other rule says (`describedBuilding`). */
export const costRules = (table: BuildingEntry[], area: string): BuildCost[] =>
  table
    // Wealth, which has none, has a rule of its own.
    .filter(({ cost }) => cost > 0)
    .flatMap((entry): BuildCost[] => {
      const effects = describedBuilding(entry),
        rules = buildCosts(
          [[entry.building as unknown as typeof Buildable, entry.cost]],
          `${area}:city/build-cost`
        );

      return effects.length === 0
        ? rules
        : rules.map((rule, index) =>
            index === 0
              ? describedRule(rule, new Description(...effects))
              : rule
          );
    });

const entryOf = (buildItem: BuildItem): BuildingEntry | null =>
  buildingEntry(buildItem.item() as unknown as typeof CityImprovement);

const isWonder = ({ building }: BuildingEntry): boolean =>
  Object.prototype.isPrototypeOf.call(Wonder, building);

export const getRules = (
  table: BuildingEntry[],
  game: Pick<Game, 'cities' | 'landMasses'>
): (BuildCost | BuildCostModifier)[] => [
  ...costRules(table, 'civ3-city-improvement'),

  // First, as the traits and the level then lower or raise it.
  new BuildCostModifier(
    'civ3-city-improvement:city/build-cost/palace',
    new High(),
    new Criterion(
      (buildItem: BuildItem, city: City | null): boolean =>
        city !== null &&
        buildItem.item() === (Palace as unknown as typeof Buildable)
    ),
    new Effect(
      (buildItem: BuildItem, city: City | null, cost: number): number =>
        palaceCost(
          game.cities.getByPlayer(city!.player()).length,
          worldSizeOf(city!.tile().map()).optimalCities,
          cost
        )
    )
  ),

  // A building that suits one of its civilization's traits costs half. The rules mark some for the Commercial too, but
  //  nothing is cheaper for them; nor are Great Wonders for anybody.
  new BuildCostModifier(
    'civ3-city-improvement:city/build-cost/trait',
    new Criterion((buildItem: BuildItem, city: City | null): boolean => {
      const entry = entryOf(buildItem);

      return (
        city !== null &&
        entry !== null &&
        !isWonder(entry) &&
        (entry.traits ?? []).some(
          (trait) =>
            trait !== 'commercial' && hasCivilizationTrait(city.player(), trait)
        )
      );
    }),
    new Effect(
      (buildItem: BuildItem, city: City | null, cost: number): number =>
        Math.floor(cost / 2)
    )
  ),
];

export default getRules;
