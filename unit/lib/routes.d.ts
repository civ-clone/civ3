import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/**
 * Whether the roads and railroads on `tile` are any use to `player`'s units: those on somebody else's land aren't, at war
 *  or at peace, unless they've given them a right of passage.
 */
export declare const mayUseRoutesOn: (
  game: Pick<Game, 'extension'>,
  player: Player,
  tile: Tile
) => boolean;
export default mayUseRoutesOn;
