import { IBuildable } from '@civ-clone/core-city-build/Buildable';
import { Carrier, NuclearSubmarine } from '../../unit/Units';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import { buildingEntry } from '../../city-improvement/lib/buildings';
import { unitEntry } from '../../unit/unitTable';

/** Whether a mobilised civilization may build `Building`: one that suits the Militaristic. */
export const isMilitaryBuilding = (Building: typeof CityImprovement): boolean =>
  buildingEntry(Building)?.traits?.includes('militaristic') ?? false;

/** Whether `Item` is a unit that fights, rather than one that works, explores or only carries others. */
export const isFightingUnit = (Item: IBuildable): boolean => {
  const entry = unitEntry(Item as unknown as typeof Unit);

  return (
    entry !== null &&
    (entry.attack > 0 || entry.defence > 0 || entry.bombard !== undefined) &&
    (entry.carries === undefined ||
      // These carry aircraft and missiles.
      entry.unit === Carrier ||
      entry.unit === NuclearSubmarine)
  );
};
