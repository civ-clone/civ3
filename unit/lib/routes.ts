import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import letsThrough from '@civ-clone/base-deal-term-right-of-passage/letsThrough';

/**
 * Whether the roads and railroads on `tile` are any use to `player`'s units: those on somebody else's land aren't, at war
 *  or at peace, unless they've given them a right of passage.
 */
export const mayUseRoutesOn = (
  game: Pick<Game, 'extension'>,
  player: Player,
  tile: Tile
): boolean => {
  const holder = holderOf(tile);

  return (
    holder === null || holder === player || letsThrough(game, holder, player)
  );
};

export default mayUseRoutesOn;
