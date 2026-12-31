import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/**
 * What a computer player does with its great leaders and armies: takes a military leader to a city and makes an army of them,
 *  fills it with the best it has near, and only then lets it go to war; and puts a scientific one to work at once.
 */
export declare class Leaders extends Strategy {
  private _game;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
  private lead;
  private goToCity;
  /** Whether `army` is in a city with room left in it. */
  private isWaiting;
  /** The armies near `unit` that wait for more, the one with the most in it first. */
  private waiting;
  private enlist;
  /** Whether nobody but armies and `unit` would be left to hold the city it is in. */
  private isLastInCity;
  private order;
  /** Sends `unit` to `to`. Nobody is offered a journey to the next tile, only the step. */
  private goTo;
  private stateOf;
}
export default Leaders;
