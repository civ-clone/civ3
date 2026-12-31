import { End } from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
/** What the world does of itself, once everybody has moved. */
export declare const getRules: (game: Game) => End[];
export default getRules;
