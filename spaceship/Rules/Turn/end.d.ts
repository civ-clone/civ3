import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
/** The ship launched this turn arrives, before any other way the game could end. */
export declare const getRules: (
  game: Pick<Game, 'players' | 'spaceships'>
) => End[];
export default getRules;
