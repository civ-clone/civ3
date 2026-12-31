import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  PendingEffect,
  PendingEffectRegistry,
  instance as pendingEffectRegistryInstance,
} from '@civ-clone/core-pending-effect';
import {
  cityStatus,
  registerCityStatusHandler,
} from '@civ-clone/base-city-happiness-status/lib/cityStatus';
import City from '@civ-clone/core-city/City';

/** Recorded in the save for a city in disorder, with how many turns running it has been (`disorderTurns`). */
export const CIVIL_DISORDER = 'civ3-city-happiness:civil-disorder';

/** Recorded in the save for a city celebrating "We Love the King Day". */
export const LEADER_CELEBRATION = 'civ3-city-happiness:leader-celebration';

export const civilDisorder = (
  city: City,
  pendingEffects: PendingEffectRegistry = pendingEffectRegistryInstance
): PendingEffect | null => cityStatus(CIVIL_DISORDER, city, pendingEffects);

export const leaderCelebration = (
  city: City,
  pendingEffects: PendingEffectRegistry = pendingEffectRegistryInstance
): PendingEffect | null => cityStatus(LEADER_CELEBRATION, city, pendingEffects);

/** How many turns running a city whose disorder is `recorded` has been in it. */
export const disorderTurns = (recorded: PendingEffect | null): number =>
  recorded === null ? 0 : Number(recorded.data().turns ?? 1);

/** Another turn of the disorder `recorded`. */
export const countDisorder = (recorded: PendingEffect): void =>
  recorded.setData({ turns: String(disorderTurns(recorded) + 1) });

/** Registered with the rules, at import, so a status loaded from a save can still end. */
export const registerHandlers = (
  pendingEffects: PendingEffectRegistry = pendingEffectRegistryInstance,
  engine: Engine = engineInstance
): void => {
  registerCityStatusHandler(
    CIVIL_DISORDER,
    'city:order-restored',
    pendingEffects,
    engine
  );

  registerCityStatusHandler(
    LEADER_CELEBRATION,
    'city:leader-celebration-ended',
    pendingEffects,
    engine
  );
};
