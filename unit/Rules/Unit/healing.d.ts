import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/**
 * A unit that did nothing the turn before heals a hit point, or two in a city, and all of them in one with Barracks (a
 *  Harbour or an Airport, for ships and aircraft). In another player's land it heals nothing without Battlefield Medicine.
 */
export declare const getRules: (game: Game) => (Moved | TurnStart)[];
export default getRules;
