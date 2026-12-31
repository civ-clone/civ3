import SharedWork, { WorkSharing } from '@civ-clone/core-unit/Rules/SharedWork';
import BuildingFortress from '@civ-clone/base-unit-action-build-fortress/Rules/BuildingFortress';
import BuildingIrrigation from '@civ-clone/base-unit-action-build-irrigation/Rules/BuildingIrrigation';
import BuildingMine from '@civ-clone/base-unit-action-build-mine/Rules/BuildingMine';
import BuildingRailroad from '@civ-clone/base-unit-action-build-railroad/Rules/BuildingRailroad';
import BuildingRoad from '@civ-clone/base-unit-action-build-road/Rules/BuildingRoad';
import { BuildingBarricade } from '../../BuildBarricade';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import CleaningPollution from '@civ-clone/base-unit-action-clean-pollution/Rules/CleaningPollution';
import ClearingForest from '@civ-clone/base-unit-action-clear-forest/Rules/ClearingForest';
import ClearingJungle from '@civ-clone/base-unit-action-clear-jungle/Rules/ClearingJungle';
import ClearingSwamp from '@civ-clone/base-unit-action-clear-swamp/Rules/ClearingSwamp';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import PlantingForest from '@civ-clone/base-unit-action-plant-forest/Rules/PlantingForest';
import Unit from '@civ-clone/core-unit/Unit';
import WorkRate from '@civ-clone/core-unit/Rules/WorkRate';
import { Crusader, Workers } from '../../Units';
import { workerSpeed } from './movementCost';
import SharedJob from '@civ-clone/core-unit/Rules/SharedJob';

/** What a worker does that takes it turns, by the busy rule of each. */
export const sharedJobs: (typeof Busy)[] = [
  BuildingBarricade,
  BuildingFortress,
  BuildingIrrigation,
  BuildingMine,
  BuildingRailroad,
  BuildingRoad,
  CleaningPollution,
  ClearingForest,
  ClearingJungle,
  ClearingSwamp,
  PlantingForest,
];

/**
 * A player's workers doing the same job on a tile do it together, and are all done at once: "two Workers work twice as
 *  rapidly as one, and three can accomplish a task in one-third the standard time" (the manual). What's done stays with
 *  whoever is still at it.
 */
export const getRules = (game: Game): (SharedJob | SharedWork | WorkRate)[] => [
  new SharedJob(
    'civ3-unit:unit/shared-job/worker-jobs',
    new Criterion((BusyRule: typeof Busy): boolean =>
      sharedJobs.includes(BusyRule)
    ),
    new Effect((): boolean => true)
  ),
  new SharedWork(
    'civ3-unit:unit/shared-work',
    new Effect((): WorkSharing => ({ keepsWork: false, units: game.units }))
  ),
  new WorkRate(
    'civ3-unit:unit/work-rate',
    new Criterion(
      (unit: Unit): boolean =>
        unit instanceof Workers || unit instanceof Crusader
    ),
    new Effect((unit: Unit): number => workerSpeed(unit, game))
  ),
];

export default getRules;
