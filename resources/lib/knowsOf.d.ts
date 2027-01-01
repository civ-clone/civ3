import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Whether `player` can make out `resource`, a resource's class: they have the advance that shows it, if it needs one. */
export declare const knowsOf: (
  player: Player,
  resource: unknown,
  { playerResearch }: Pick<Game, 'playerResearch'>
) => boolean;
export default knowsOf;
