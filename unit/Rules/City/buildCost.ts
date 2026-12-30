import {
  BuildCost,
  buildCost,
} from '@civ-clone/core-city-build/Rules/BuildCost';
import Buildable from '@civ-clone/core-city-build/Buildable';
import { unitTable } from '../../unitTable';

export const getRules: () => BuildCost[] = (): BuildCost[] =>
  unitTable.flatMap(({ unit, cost }): BuildCost[] =>
    buildCost(
      unit as unknown as typeof Buildable,
      cost,
      'civ3-unit:city/build-cost'
    )
  );

export default getRules;
