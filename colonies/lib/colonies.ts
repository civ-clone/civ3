import Colony from '../Colony';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { resourceEntry } from '../../resources/resourceTable';

/** The colony on `tile`, whoever has it. */
export const colonyOn = (
  tile: Tile,
  { tileImprovements }: Pick<Game, 'tileImprovements'>
): Colony | null =>
  (tileImprovements
    .getByTile(tile)
    .find((improvement) => improvement instanceof Colony) as
    | Colony
    | undefined) ?? null;

/** Whether `player` could have a colony on `tile`: a luxury or a strategic resource they know of, in nobody's land. */
export const maySettle = (
  player: Player,
  tile: Tile,
  game: Pick<
    Game,
    'cities' | 'playerResearch' | 'terrainFeatures' | 'tileImprovements'
  >
): boolean =>
  tile.isLand() &&
  holderOf(tile) === null &&
  game.cities.getByTile(tile) === null &&
  colonyOn(tile, game) === null &&
  game.terrainFeatures.getByTerrain(tile.terrain()).some((feature) => {
    const entry = resourceEntry(feature);

    return (
      entry !== null &&
      entry.kind !== 'bonus' &&
      (entry.revealedBy === undefined ||
        game.playerResearch.getByPlayer(player).completed(entry.revealedBy))
    );
  });
