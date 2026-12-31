import Created from '@civ-clone/core-city-improvement/Rules/Created';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Whether the Great Wonders `player` built, and still has, are between them for both of what they're good at. */
export declare const wondersSuit: (
  player: Player,
  game: Pick<Game, 'cities' | 'extension'>
) => boolean;
export declare const getRules: (game: Game) => Created[];
export default getRules;
