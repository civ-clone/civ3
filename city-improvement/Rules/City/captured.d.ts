import Captured from '@civ-clone/core-city/Rules/Captured';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
export declare const CAPTURED_LOSSES_RULE =
  'civ3-city-improvement:city/captured/lose-improvements';
/** Whether `building` is lost as its city changes hands: the Palace, small Wonders and whatever makes culture. */
export declare const isLostOnCapture: (building: CityImprovement) => boolean;
export declare const getRules: (
  cityImprovementRegistry: CityImprovementRegistry
) => Captured[];
export default getRules;
