import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** A city this near one of an enemy's, in tiles, is at the front. */
export declare const FRONT = 8;
/**
 * How a computer player at war puts up Radar Towers: beside its cities nearest the enemy, one at a time. Whoever builds
 *  one is used up, so it never sends the last of its workers.
 */
export declare class RadarTowers extends Strategy {
  private _game;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
  private noteKey;
  private forget;
  /** The one `player` is putting up already, if it can still be done. */
  private errandOf;
  private isSite;
  /** The cities of `player`'s near an enemy's that no Radar Tower helps, the nearest first. */
  private front;
  private setOut;
  private follow;
}
export default RadarTowers;
