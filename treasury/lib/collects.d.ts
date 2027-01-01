import { PlayerGovernmentRegistry } from '@civ-clone/core-government/PlayerGovernmentRegistry';
import Player from '@civ-clone/core-player/Player';
/**
 * Whether `player`'s cities' gold reaches their treasury and their buildings are paid for: not under Anarchy, which has
 *  no commerce to pay with. No source says what upkeep does then: not charging it is ours. Collecting the gold and
 *  counting it both ask this.
 */
export declare const collectsGold: (
  player: Player,
  playerGovernmentRegistry?: PlayerGovernmentRegistry
) => boolean;
export default collectsGold;
