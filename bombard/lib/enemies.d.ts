import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Whether `player` may fire on what is `other`'s: only what it's at war with, as the barbarians always are. */
export declare const isEnemy: (
  player: Player,
  other: Player,
  { interactions }: Pick<Game, 'interactions'>
) => boolean;
export default isEnemy;
