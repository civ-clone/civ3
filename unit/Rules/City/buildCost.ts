import {
  BuildCost,
  buildCost,
} from '@civ-clone/core-city-build/Rules/BuildCost';
import Buildable from '@civ-clone/core-city-build/Buildable';
import Description from '@civ-clone/core-rule/Description';
import describedRule from '../../lib/describedRule';
import describedUnit from '../../lib/describedUnit';
import { unitTable } from '../../unitTable';

/** What each unit costs, with what it can do beyond its numbers (`describedUnit`). */
export const getRules: () => BuildCost[] = (): BuildCost[] =>
  unitTable.flatMap((entry): BuildCost[] => {
    const effects = describedUnit(entry);

    return buildCost(
      entry.unit as unknown as typeof Buildable,
      entry.cost,
      'civ3-unit:city/build-cost'
    ).map((rule, index) =>
      index === 0 && effects.length > 0
        ? describedRule(rule, new Description(...effects))
        : rule
    );
  });

export default getRules;
