import { GovernmentEntry } from '../governmentTable';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** What the rules say of the government `player` has: Anarchy's, for a player with none yet. */
export declare const governmentOf: (
  player: Player,
  { playerGovernments }: Pick<Game, 'playerGovernments'>
) => GovernmentEntry;
export default governmentOf;
