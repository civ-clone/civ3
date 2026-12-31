import {
  BuildCost,
  buildCosts,
} from '@civ-clone/core-city-build/Rules/BuildCost';
import Buildable from '@civ-clone/core-city-build/Buildable';
import partTable from '../../partTable';

export const getRules = (): BuildCost[] =>
  buildCosts(
    partTable.map(({ part, cost }): [typeof Buildable, number] => [
      part as unknown as typeof Buildable,
      cost,
    ]),
    'civ3-spaceship:city/build-cost'
  );

export default getRules;
