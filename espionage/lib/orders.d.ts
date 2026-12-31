import { Agent, Caution, MissionEntry, MissionName } from './missions';
import Advance from '@civ-clone/core-science/Advance';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** How a mission went. */
export interface MissionOutcome {
  mission: MissionName;
  city: City;
  succeeded: boolean;
  /** Whether the agent was caught, so whoever it was sent against knows of it. */
  caught: boolean;
  gold: number;
  /** What was stolen. */
  advance?: typeof Advance;
  /** Whether it was taken as an act of war. */
  war?: boolean;
}
/**
 * Who `player` has to send against `rival`: a spy, if one is planted, war or no war, or else a diplomat, where there is an
 *  embassy that a war hasn't closed.
 */
export declare const agentAgainst: (
  player: Player,
  rival: Player,
  game: Game
) => Agent | null;
/** Where `player` can have `mission` done against `rival`: the cities it knows of, or the capital. None if it can't be. */
export declare const citiesFor: (
  mission: MissionEntry,
  player: Player,
  rival: Player,
  game: Game
) => City[];
/** Whether `player` can have anything at all done against `rival`. */
export declare const canSendAgent: (
  player: Player,
  rival: Player,
  game: Game
) => boolean;
/** The chance, in percent, that a mission does what it is for; `null` where that depends on more than the agent. */
export declare const chanceOfSuccess: (
  mission: MissionEntry,
  player: Player,
  rival: Player,
  caution: Caution,
  game: Game
) => number | null;
/**
 * Has `player`'s agent carry out a mission in `city`, and pays for it. Everything is checked here, whoever asks: `null` if
 *  there is no such mission to be had there, or not the gold for it. All but whose turn it is, as for any other order: that's
 *  for whoever takes them. Its event says all of how it went, for the one who sent the agent: the rival only knows of one
 *  that was `caught`.
 */
export declare const sendAgent: (
  player: Player,
  name: MissionName,
  city: City,
  caution: Caution,
  game: Game
) => MissionOutcome | null;
export default sendAgent;
