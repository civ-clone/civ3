import { AttitudeLevel } from './attitude';
import Dependencies from './Dependencies';
import Player from '@civ-clone/core-player/Player';
/** How many turns from the start of a war a computer player won't talk to whoever it is at war with. */
export declare const NO_TALKS_FOR = 5;
/** From how many turns a computer player only carries on with a war it is winning easily. */
export declare const LONG_WAR = 20;
/** How many turns a computer player keeps a peace that was signed, but for a pact that calls on it. */
export declare const PEACE_HOLDS_FOR = 20;
/**
 * How many times as strong as somebody a computer player has to be to start a war with them, by how it feels about them. The
 *  advisors call 1.2 times strong. Computer players trade so much that most of them are gracious to each other.
 */
export declare const STRONG_ENOUGH_TO_START: Record<AttitudeLevel, number>;
/** How many times as strong as the other side a computer player has to be to carry on with a long war. */
export declare const STRONG_ENOUGH_TO_CARRY_ON = 2;
type Registries = Pick<Dependencies, 'interactionRegistry' | 'turn'>;
/** How many turns the two have been at war: from when they met, if they met at it. `null` if they aren't. */
export declare const turnsAtWar: (
  dependencies: Dependencies,
  player: Player,
  other: Player
) => number | null;
/** Whether the war the two are at has only just begun, too soon to talk about. One they met at isn't. */
export declare const tooSoonToTalk: (
  dependencies: Dependencies,
  player: Player,
  other: Player
) => boolean;
/**
 * Whether the two signed a peace, to end a war rather than as they met, so lately that a computer player still keeps it. Two
 *  who met at war, by a pact kept, had none before it.
 */
export declare const peaceHolds: (
  { interactionRegistry, turn }: Registries,
  player: Player,
  other: Player
) => boolean;
export {};
