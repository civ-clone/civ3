import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** Whether an enemy of `player`'s that they know of, or the barbarians, are on `tile` or next to it: no place to send workers to. */
export declare const isDangerous: (
  player: Player,
  tile: Tile,
  game: Pick<Game, 'interactions' | 'rules' | 'units'>
) => boolean;
export default isDangerous;
