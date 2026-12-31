import { Game } from '@civ-clone/core-game';
/**
 * Has `game` know how the work its units begin is finished. Each action says so to the default game alone, as it is
 *  loaded, and what is owed to a game's units is in that game: without this nothing there could finish it.
 */
export declare const knowWork: ({ pendingEffects }: Game) => void;
export default knowWork;
