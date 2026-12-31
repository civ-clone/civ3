import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** How many turns a unit stays where it is before its player takes it to be stranded. */
export declare const STRANDED_FOR = 20;
/**
 * What a computer player lets go of: Settlers that have found nowhere to settle and no city to join, and fighters it pays
 *  for that better ones have replaced, left out in the open. A ship put them ashore where another's borders came to be,
 *  as a rule, and none will come back for them.
 */
export declare class Stranded extends Strategy {
  private _game;
  private _since;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
  private pays;
  private isStranded;
  /** Whether `unit` is an out-of-date fighter outside a city, on a tile with nothing of its player's to guard. */
  private isLeftOut;
}
export default Stranded;
