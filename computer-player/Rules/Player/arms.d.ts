import UnitsWanted from '@civ-clone/base-strategy-ai/Rules/UnitsWanted';
import { Game } from '@civ-clone/core-game';
import UnitRoles from '@civ-clone/base-unit-role/Rules/UnitRoles';
/** How much each is wanted by a player with none, where an attacker is worth 4 and a defender for another city 3. */
export declare const GUN_NEED = 2;
export declare const BOMBER_NEED = 2;
export declare const FIGHTER_NEED = 1.5;
/** How many cities have a bomber between them, and a fighter, and how many bombers are enough. */
export declare const CITIES_A_BOMBER = 3;
export declare const CITIES_A_FIGHTER = 5;
export declare const MOST_BOMBERS = 8;
/** The most turns a city spends on a gun, and on an aircraft, which costs more. */
export declare const TURNS_ON_A_GUN = 10;
export declare const TURNS_ON_AN_AIRCRAFT = 20;
/** The least a ship attacks with to be built to fight: a Curragh is listed as one that does, for want of anything else to be. */
export declare const FIGHTING_SHIP = 2;
export declare const getRules: (game: Game) => (UnitsWanted | UnitRoles)[];
export default getRules;
