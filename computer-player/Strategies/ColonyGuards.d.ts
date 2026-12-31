import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
/** How many other guards a city has before it can spare one. */
export declare const LEFT_IN_CITY = 2;
/** How far from its colony a guard is found, in tiles, and how long it's given to get there. */
export declare const FROM_WITHIN = 12;
export declare const ON_THE_WAY_FOR = 30;
/** Whether `unit` is one to hold a tile with: on land, and no better at attacking than at that. */
export declare const isGuard: (unit: Unit) => boolean;
/**
 * How a computer player keeps its colonies, which anybody at war with it who gets to one destroys: it sends each a guard from
 *  a city that can spare one, one at a time, and has them stay.
 */
export declare class ColonyGuards extends Strategy {
  private _colonies;
  private _game;
  private _unreached;
  constructor(game: Game);
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
  /** Looked for once a turn, as there can be thousands of improvements to look through. */
  private coloniesOf;
  private isGuarded;
  private canBeSpared;
  private isGivenUp;
  private giveUp;
  private forget;
  /** Whoever is on their way, while there's still a colony for them to go to. */
  private postingOf;
}
export default ColonyGuards;
