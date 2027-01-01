import { TrespassGame } from './trespassers';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { SightGame } from '../../bombard/lib/sight';
import { WithdrawGame } from './withdraw';
declare global {
  interface ChoiceMetaDataMap {
    'trespass.leave-or-fight': boolean | null;
  }
}
/**
 * What `holder` can tell `player` whose units it sees on its land: to please go, and from the next turn on, if they are still
 *  there and could fight, to leave or go to war, unless there is nowhere for them to go. `null` if it can say nothing.
 */
export declare const canTell: (
  holder: Player,
  player: Player,
  game: TrespassGame & WithdrawGame & SightGame
) => 'ask' | 'order' | null;
/**
 * What `player` does about an order of `holder`'s: a person is asked, once however often this is called before they answer,
 *  and a computer player leaves unless it would fight.
 */
export declare const answerOrder: (
  player: Player,
  holder: Player,
  game: Game
) => Promise<void>;
/**
 * `player` answers every order to leave there is, one at a time, as a person is asked about each. Settles once they all are,
 *  those already being asked about too, so it can be called again to wait for them, or to ask after a load.
 */
export declare const answerOrders: (
  player: Player,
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
