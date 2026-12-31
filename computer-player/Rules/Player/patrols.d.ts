import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** A computer player's aircraft on air superiority, or aboard a carrier, are given orders again each turn. */
export declare const getRules: (
  game: Pick<Game, 'clients' | 'units'>
) => TurnStart[];
export default getRules;
