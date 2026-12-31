import { Build } from '@civ-clone/core-city-build/Rules/Build';
import Detonated from '@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated';
import { Game } from '@civ-clone/core-game';
/** How likely each tile of land there without a city is to be polluted. */
export declare const FALLOUT: number;
/** How likely each unit there is to die. One aboard a ship is lost with it too, and an army lives or dies as one. */
export declare const UNITS_KILLED: number;
/**
 * A nuclear weapon kills each unit on its tile and those around it one time in two, and half the people of any city there, and
 *  pollutes the land. A missile defence may stop it. Nobody makes one before the Manhattan Project, and then everybody can.
 */
export declare const getRules: (game: Game) => (Build | Detonated)[];
export default getRules;
