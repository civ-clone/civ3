import {
  IWonderStatus,
  everBuilt,
  wonderStatus,
  wonderHistory as wonderHistoryIn,
} from '@civ-clone/base-wonder/lib/wonderHistory';
import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { WonderRegistry } from '@civ-clone/core-wonder/WonderRegistry';
import { wonderTable } from '../wonderTable';

export { everBuilt, wonderStatus };

/** Every Great Wonder ever built, standing or lost, in the rules' order. */
export const wonderHistory = (
  wonderRegistry?: WonderRegistry,
  cityImprovementRegistry?: CityImprovementRegistry
): IWonderStatus[] =>
  wonderHistoryIn(
    wonderTable.map(({ building }) => building as typeof Wonder),
    wonderRegistry,
    cityImprovementRegistry
  );

export default wonderHistory;
