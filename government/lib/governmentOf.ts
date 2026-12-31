import { GovernmentEntry, governmentEntry } from '../governmentTable';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';

/** What the rules say of the government `player` has: Anarchy's, for a player with none yet. */
export const governmentOf = (
  player: Player,
  { playerGovernments }: Pick<Game, 'playerGovernments'>
): GovernmentEntry => {
  try {
    return governmentEntry(playerGovernments.getByPlayer(player).current());
  } catch (e) {
    // Before the game has given them one, and for the barbarians.
    return governmentEntry(null);
  }
};

export default governmentOf;
