import { IBuildable as Buildable } from '@civ-clone/core-city-build/Buildable';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import { Game } from '@civ-clone/core-game';
import Hold from '@civ-clone/core-city-build/Rules/Hold';
import { POPULATION_HOLD_RULE } from '../../RuleIds';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../../unitTable';

/** How many citizens `item` takes from the city that builds it. */
export const populationCost = (item: unknown): number =>
  typeof item === 'function' && Object.prototype.isPrototypeOf.call(Unit, item)
    ? unitEntry(item as typeof Unit)?.population ?? 0
    : 0;

/** A city waits to complete Settlers or Workers until it would have a citizen left. */
export const getRules = ({ cityGrowth }: Pick<Game, 'cityGrowth'>): Hold[] => [
  new Hold(
    POPULATION_HOLD_RULE,
    new Criterion((cityBuild: CityBuild, item: Buildable): boolean => {
      const citizens = populationCost(item);

      return (
        citizens > 0 &&
        cityGrowth.getByCity(cityBuild.city()).size() <= citizens
      );
    })
  ),
];

export default getRules;
