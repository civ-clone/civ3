import { IBuildable } from '@civ-clone/core-city-build/Buildable';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
/** Whether a mobilised civilization may build `Building`: one that suits the Militaristic. */
export declare const isMilitaryBuilding: (
  Building: typeof CityImprovement
) => boolean;
/** Whether `Item` is a unit that fights, rather than one that works, explores or only carries others. */
export declare const isFightingUnit: (Item: IBuildable) => boolean;
