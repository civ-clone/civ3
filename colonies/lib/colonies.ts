import Colony from '../Colony';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { builderOn } from '../../structures/lib/structures';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { ResourceEntry, resourceEntry } from '../../resources/resourceTable';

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

/** What there is on `tile` for a colony to work: a luxury or a strategic resource, whether or not anybody knows of it. */
const colonyResources = (
  tile: Tile,
  { terrainFeatures }: Pick<Game, 'terrainFeatures'>
): ResourceEntry[] =>
  terrainFeatures
    .getByTerrain(tile.terrain())
    .map(resourceEntry)
    .filter(
      (entry): entry is ResourceEntry =>
        entry !== null && entry.kind !== 'bonus'
    );

export const worthAColony = (
  tile: Tile,
  game: Pick<Game, 'terrainFeatures'>
): boolean => colonyResources(tile, game).length > 0;

/** Those of them `player` knows of. */
export const knownResources = (
  player: Player,
  tile: Tile,
  game: Pick<Game, 'playerResearch' | 'terrainFeatures'>
): ResourceEntry[] =>
  colonyResources(tile, game).filter(
    ({ revealedBy }) =>
      revealedBy === undefined ||
      game.playerResearch.getByPlayer(player).completed(revealedBy)
  );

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
  builderOn(tile, game) === null &&
  knownResources(player, tile, game).length > 0;
