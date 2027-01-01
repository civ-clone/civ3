import { Game } from '@civ-clone/core-game';
import MayEnterLand from '@civ-clone/base-diplomacy/Rules/MayEnterLand';
/**
 * Anybody may walk over a border, and breaks no peace by it. Whoever's land it is can tell them to leave. A computer
 *  player only sends over those who don't fight: its armies would take every short cut, and be ordered out each turn.
 */
export declare const getRules: (
  game: Pick<Game, 'clients' | 'transports'>
) => MayEnterLand[];
export default getRules;
