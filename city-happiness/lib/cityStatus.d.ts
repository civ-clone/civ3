import { Engine } from '@civ-clone/core-engine/Engine';
import {
  PendingEffect,
  PendingEffectRegistry,
} from '@civ-clone/core-pending-effect';
import City from '@civ-clone/core-city/City';
/** Recorded in the save for a city in disorder, with how many turns running it has been (`disorderTurns`). */
export declare const CIVIL_DISORDER = 'civ3-city-happiness:civil-disorder';
/** Recorded in the save for a city celebrating "We Love the King Day". */
export declare const LEADER_CELEBRATION =
  'civ3-city-happiness:leader-celebration';
export declare const civilDisorder: (
  city: City,
  pendingEffects?: PendingEffectRegistry
) => PendingEffect | null;
export declare const leaderCelebration: (
  city: City,
  pendingEffects?: PendingEffectRegistry
) => PendingEffect | null;
/** How many turns running a city whose disorder is `recorded` has been in it. */
export declare const disorderTurns: (recorded: PendingEffect | null) => number;
/** Another turn of the disorder `recorded`. */
export declare const countDisorder: (recorded: PendingEffect) => void;
/** Registered with the rules, at import, so a status loaded from a save can still end. */
export declare const registerHandlers: (
  pendingEffects?: PendingEffectRegistry,
  engine?: Engine
) => void;
