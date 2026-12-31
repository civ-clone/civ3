import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** A computer player's aircraft on air superiority come off it each turn, to be given orders again. */
export declare const getRules: (
  game: Pick<Game, 'clients' | 'units'>
) => TurnStart[];
export default getRules;
