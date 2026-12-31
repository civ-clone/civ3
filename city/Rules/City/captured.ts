import {
  CityGrowthRegistry,
  instance as cityGrowthRegistryInstance,
} from '@civ-clone/core-city-growth/CityGrowthRegistry';
import {
  CityBuildRegistry,
  instance as cityBuildRegistryInstance,
} from '@civ-clone/core-city-build/CityBuildRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  AvailableSpecialistRegistry,
  instance as availableSpecialistRegistryInstance,
} from '@civ-clone/core-city/AvailableSpecialistRegistry';
import {
  SpecialistRegistry,
  instance as specialistRegistryInstance,
} from '@civ-clone/core-city/SpecialistRegistry';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { KEEP_BUILD_RULE } from '../../RuleIds';
import Player from '@civ-clone/core-player/Player';
import clearCapturedBuild from '../../lib/capturedBuild';
import isHuman from '../../../difficulty/isHuman';
import { reassignWorkers } from '../../lib/assignWorkers';
import {
  instance as playerWorldRegistryInstance,
  PlayerWorldRegistry,
} from '@civ-clone/core-player-world/PlayerWorldRegistry';
import {
  instance as workedTileRegistryInstance,
  WorkedTileRegistry,
} from '@civ-clone/core-city/WorkedTileRegistry';
import { isRevolt } from '../../../unit/lib/revolt';

export const getRules: (
  cityGrowthRegistry?: CityGrowthRegistry,
  cityBuildRegistry?: CityBuildRegistry,
  engine?: Engine,
  playerWorldRegistry?: PlayerWorldRegistry,
  workedTileRegistry?: WorkedTileRegistry,
  specialistRegistry?: SpecialistRegistry,
  availableSpecialistRegistry?: AvailableSpecialistRegistry,
  clientRegistry?: ClientRegistry,
  outlasts?: (city: City, captor: Player) => boolean
) => Captured[] = (
  cityGrowthRegistry: CityGrowthRegistry = cityGrowthRegistryInstance,
  cityBuildRegistry: CityBuildRegistry = cityBuildRegistryInstance,
  engine: Engine = engineInstance,
  playerWorldRegistry: PlayerWorldRegistry = playerWorldRegistryInstance,
  workedTileRegistry: WorkedTileRegistry = workedTileRegistryInstance,
  specialistRegistry: SpecialistRegistry = specialistRegistryInstance,
  availableSpecialistRegistry: AvailableSpecialistRegistry = availableSpecialistRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance,
  // Whether a city of a single citizen is taken as it is, rather than destroyed.
  outlasts: (city: City, captor: Player) => boolean = () => false
): Captured[] => [
  new Captured(
    'civ3-city:city/captured/reset-build-progress',
    new Effect((capturedCity: City): void =>
      cityBuildRegistry.getByCity(capturedCity).progress().set(0)
    )
  ),
  new Captured(
    // Auto is the previous owner's standing order, not the city's.
    'civ3-city:city/captured/stop-auto',
    new Effect((capturedCity: City): void =>
      cityBuildRegistry.getByCity(capturedCity).setAuto(false)
    )
  ),
  // A computer player chooses the city's build again. After `stop-auto`, so that nothing chooses for the city.
  new Captured(
    'civ3-city:city/captured/clear-build',
    new Criterion(
      (capturedCity: City, capturingPlayer: Player): boolean =>
        !isHuman(capturingPlayer, clientRegistry)
    ),
    new Effect((capturedCity: City): void =>
      clearCapturedBuild(cityBuildRegistry.getByCity(capturedCity))
    )
  ),
  new Captured(
    // A person keeps what the city was building, at their own price.
    KEEP_BUILD_RULE,
    new Criterion((capturedCity: City, capturingPlayer: Player): boolean =>
      isHuman(capturingPlayer, clientRegistry)
    ),
    new Effect((capturedCity: City): void => {
      const cityBuild = cityBuildRegistry.getByCity(capturedCity);

      if (cityBuild.building() === null) {
        cityBuild.setCleared('captured');

        return;
      }

      // The previous owner's queue goes, as it does when the build is cleared.
      cityBuild.clearQueue();
      // What its new owner can't build, a small Wonder they have already say, is dropped.
      cityBuild.revalidate();

      if (cityBuild.building() !== null) {
        cityBuild.reprice();
      }
    })
  ),
  // A captured city loses a citizen, unless it went over of its own accord. One with a single citizen keeps them if it
  //  has any culture, or is its captor's own again, and is destroyed if not.
  new Captured(
    'civ3-city:city/captured/shrink',
    new Criterion(
      (
        capturedCity: City,
        capturingPlayer: Player,
        player: Player,
        cause: unknown
      ): boolean => !isRevolt(cause)
    ),
    new Effect((capturedCity: City, capturingPlayer: Player): void => {
      const growth = cityGrowthRegistry.getByCity(capturedCity);

      if (growth.size() > 1 || !outlasts(capturedCity, capturingPlayer)) {
        growth.shrink(Captured);
      }
    })
  ),
  // The food box is the new owner's. A city that shrank has had it worked out already, and one that's gone has none
  //  (checked here, as every `Criterion` is evaluated before any `Effect` runs).
  new Captured(
    'civ3-city:city/captured/set-growth-cost',
    new Effect((capturedCity: City): void => {
      if (capturedCity.destroyed()) {
        return;
      }

      cityGrowthRegistry.getByCity(capturedCity).setCost();
    })
  ),
  new Captured(
    'civ3-city:city/captured/emit',
    // The cause goes with it, so that a listener can tell a conquest from a revolt.
    new Effect(
      (
        capturedCity: City,
        capturingPlayer: Player,
        player: Player,
        cause: unknown
      ): void => {
        engine.emit(
          'city:captured',
          capturedCity,
          capturingPlayer,
          player,
          cause
        );
      }
    )
  ),
  new Captured(
    'civ3-city:city/captured/reassign-workers',
    new Effect((capturedCity: City): void => {
      // `shrink` above destroys a size 1 `City`, which releases its tiles, and assigning any now would leave them held
      // by a `City` that no longer exists. Checked here rather than as a `Criterion`: every `Criterion` is evaluated
      // before any `Effect` runs, so one would still see the `City` as it was before `shrink`.
      if (capturedCity.destroyed()) {
        return;
      }

      reassignWorkers(
        capturedCity,
        playerWorldRegistry,
        cityGrowthRegistry,
        workedTileRegistry,
        specialistRegistry,
        availableSpecialistRegistry
      );
    })
  ),
];

export default getRules;
