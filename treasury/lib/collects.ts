import {
  PlayerGovernmentRegistry,
  instance as playerGovernmentRegistryInstance,
} from '@civ-clone/core-government/PlayerGovernmentRegistry';
import { Anarchy } from '../../government/Governments';
import Player from '@civ-clone/core-player/Player';
import governedBy from '@civ-clone/base-government-change/lib/governedBy';

/**
 * Whether `player`'s cities' gold reaches their treasury and their buildings are paid for: not under Anarchy, which has
 *  no commerce to pay with. No source says what upkeep does then: not charging it is ours. Collecting the gold and
 *  counting it both ask this.
 */
export const collectsGold = (
  player: Player,
  playerGovernmentRegistry: PlayerGovernmentRegistry = playerGovernmentRegistryInstance
): boolean => !governedBy(player, [Anarchy], playerGovernmentRegistry);

export default collectsGold;
