import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import { Palace } from '../../CityImprovements';
import { SmallWonder } from '../../../wonder/SmallWonders';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { buildingEntry } from '../../lib/buildings';
import { whileCapturing } from '@civ-clone/base-city-improvement-rules/lib/capitalChanged';

export const CAPTURED_LOSSES_RULE =
  'civ3-city-improvement:city/captured/lose-improvements';

/** Whether `building` is lost as its city changes hands: the Palace, small Wonders and whatever makes culture. */
export const isLostOnCapture = (building: CityImprovement): boolean =>
  !(building instanceof Wonder) &&
  (building instanceof Palace ||
    building instanceof SmallWonder ||
    (buildingEntry(building.constructor as typeof CityImprovement)?.culture ??
      0) > 0);

export const getRules = (
  cityImprovementRegistry: CityImprovementRegistry
): Captured[] => [
  new Captured(
    CAPTURED_LOSSES_RULE,
    new Effect((city: City): void =>
      // Its Palace is the old owner's capital, told once core-city says whose loss it was.
      whileCapturing(city, (): void =>
        cityImprovementRegistry
          .getByCity(city)
          .filter(isLostOnCapture)
          .forEach((building) => building.destroy())
      )
    )
  ),
];

export default getRules;
