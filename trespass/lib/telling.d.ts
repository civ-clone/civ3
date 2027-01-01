import { TrespassGame } from './trespassers';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { WithdrawGame } from './withdraw';
declare global {
  interface ChoiceMetaDataMap {
    'trespass.leave-or-fight': boolean | null;
  }
}
/**
 * What `holder` can tell `player` whose units are on its land: to please go, and from the next turn on, if they are still
 *  there and could fight, to leave or go to war, unless there is nowhere for them to go. `null` if it can say nothing.
 */
export declare const canTell: (
  holder: Player,
  player: Player,
  game: TrespassGame & WithdrawGame & Pick<Game, 'turn'>
) => 'ask' | 'order' | null;
/** What `player` does about an order of `holder`'s: a person is asked, and a computer player leaves unless it would fight. */
export declare const answerOrder: (
  player: Player,
  holder: Player,
  game: Game
) => Promise<void>;
/**
 * `holder` tells `player` to get off its land, as far as it has come to (`canTell`). A computer player answers an order at
 *  once, and a person as their turn starts. Whether anything was said.
 */
export declare const tellToLeave: (
  holder: Player,
  player: Player,
  game: Game
) => boolean;
