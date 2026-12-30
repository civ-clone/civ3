import {
  IWonderStatus,
  everBuilt,
  wonderStatus,
} from '@civ-clone/base-wonder/lib/wonderHistory';
import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { WonderRegistry } from '@civ-clone/core-wonder/WonderRegistry';
export { everBuilt, wonderStatus };
/** Every Great Wonder ever built, standing or lost, in the rules' order. */
export declare const wonderHistory: (
  wonderRegistry?: WonderRegistry,
  cityImprovementRegistry?: CityImprovementRegistry
) => IWonderStatus[];
export default wonderHistory;
