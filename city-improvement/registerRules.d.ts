import { Game } from '@civ-clone/core-game';
/**
 * The rules every building plays by. Those whose effects a Wonder shares (`allBuildings`) are registered here once for
 *  them all; `wonder` adds only what is a Wonder's own.
 */
export declare const register: (game: Game) => void;
export default register;
