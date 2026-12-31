import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** Nobody sends workers away for good with fewer cities than this. */
export declare const CITIES_FOR_COLONIES = 3;
/** How far from a player's cities a colony may be: any nearer and their borders reach it in time, any farther is a long road. */
export declare const NEAREST = 3;
export declare const FARTHEST = 8;
/** How long one is tried for, how long until one given up is tried again, and how often anything to go for is looked for. */
export declare const TRIED_FOR = 80;
export declare const GIVEN_UP_FOR = 40;
export declare const LOOKED_FOR_EVERY = 5;
/**
 * How a computer player gets what lies in nobody's land: one of its workers lays a road to a luxury or a strategic resource it
 *  hasn't got, and settles there once the road joins it to the capital.
 */
export declare class Colonists extends Strategy {
  private _game;
  private _givenUp;
  private _looked;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
  private noteKey;
  /** What `player`'s workers are about already, if it can still be done. */
  private errandOf;
  private forget;
  private giveUp;
  /** Finds something for `workers` to go and get, where there's anything, and has them start. */
  private setOut;
  /** The best of what `workers`' player knows of and lacks on `land`: what it would be worth to them, for how far it is. */
  private sitesFor;
  private hasColonyOn;
  /** Whether an enemy, or the barbarians, are on `tile` or next to it. */
  private isDangerous;
  /** The cities on `land` that a road would join a colony of `player`'s to: those joined to the capital, by whatever way. */
  private homesOf;
  /** Does the next thing towards a colony, and says whether there was one to do. */
  private follow;
  /** Has `workers` go to `to`, and lay a road on every tile of the way that has none. */
  private layTo;
}
export default Colonists;
