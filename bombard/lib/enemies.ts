import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { atWar } from '../../diplomacy/lib/standing';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

/** Whether `player` may fire on what is `other`'s: only what it's at war with, as the barbarians always are. */
export const isEnemy = (
  player: Player,
  other: Player,
  { interactions }: Pick<Game, 'interactions'>
): boolean =>
  player !== other &&
  (isBarbarian(player) ||
    isBarbarian(other) ||
    atWar({ interactionRegistry: interactions } as any, player, other));

export default isEnemy;
