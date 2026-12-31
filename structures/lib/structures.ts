import { AdvancedFlight, Flight, Masonry } from '../../science/Advances';
import { Airfield, Outpost, RadarTower } from '../Structures';
import {
  BuildAirfield,
  BuildOutpost,
  BuildRadarTower,
  BuildStructure,
} from '../Actions';
import { Irrigation, Mine, Railroad, Road } from '../../world/TileImprovements';
import { Hills, Mountains, Volcano } from '../../world/Terrains';
import Action from '@civ-clone/core-unit/Action';
import Advance from '@civ-clone/core-science/Advance';
import Colony from '../../colonies/Colony';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Structure from '../Structure';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

export interface StructureEntry {
  structure: typeof Structure;
  name: string;
  build: new (...args: ConstructorParameters<typeof Action>) => BuildStructure;
  advance: typeof Advance;
  /** What can already be on the tile. */
  beside: (typeof TileImprovement)[];
  /** Whether it can stand in nobody's land, and not only in its player's own. */
  anywhere: boolean;
}

export const structureTable: StructureEntry[] = [
  {
    structure: Airfield,
    name: 'airfield',
    build: BuildAirfield,
    advance: Flight,
    beside: [Road, Railroad],
    anywhere: true,
  },
  {
    structure: RadarTower,
    name: 'radar-tower',
    build: BuildRadarTower,
    advance: AdvancedFlight,
    beside: [Irrigation, Mine, Road, Railroad],
    anywhere: false,
  },
  {
    structure: Outpost,
    name: 'outpost',
    build: BuildOutpost,
    advance: Masonry,
    beside: [Irrigation, Mine, Road, Railroad],
    anywhere: true,
  },
];

/** How far, in tiles, an Outpost sees, and on higher ground. */
export const outpostSight = (tile: Tile): number =>
  tile.terrain() instanceof Mountains || tile.terrain() instanceof Volcano
    ? 4
    : tile.terrain() instanceof Hills
    ? 3
    : 2;

/** How far, in tiles, a Radar Tower helps, and how much, in percent. */
export const RADAR_REACH = 2;
export const RADAR = 25;

type Improvements = Pick<Game, 'tileImprovements'>;

export const structureOn = (
  tile: Tile,
  { tileImprovements }: Improvements
): Structure | null =>
  (tileImprovements
    .getByTile(tile)
    .find((improvement) => improvement instanceof Structure) as
    | Structure
    | undefined) ?? null;

/** Whether `Improvement` could be on `tile` with the structure there, if there is one. */
export const standsBeside = (
  tile: Tile,
  Improvement: typeof TileImprovement,
  game: Improvements
): boolean => {
  const structure = structureOn(tile, game);

  return (
    structure === null ||
    structureTable.some(
      ({ structure: Type, beside }) =>
        structure instanceof Type && beside.includes(Improvement)
    )
  );
};

/** Where `player` has an Outpost. */
export const outpostsOf = (
  player: Player,
  { tileImprovements }: Improvements
): Tile[] =>
  tileImprovements
    .filter(
      (improvement) =>
        improvement instanceof Outpost && improvement.player() === player
    )
    .map((outpost) => outpost.tile());

/** Whose colony or structure is on `tile`, which is theirs even where the land is nobody's. */
export const builderOn = (
  tile: Tile,
  { tileImprovements }: Improvements
): Player | null =>
  (
    tileImprovements
      .getByTile(tile)
      .find(
        (improvement) =>
          improvement instanceof Structure || improvement instanceof Colony
      ) as Structure | Colony | undefined
  )?.player() ?? null;

export const isAirfieldOf = (
  player: Player,
  tile: Tile,
  game: Improvements
): boolean => {
  const structure = structureOn(tile, game);

  return structure instanceof Airfield && structure.player() === player;
};

/** Whether `player` could have what `entry` lists put up on `tile`. */
export const mayBuild = (
  { advance, anywhere, beside }: StructureEntry,
  player: Player,
  tile: Tile,
  game: Pick<Game, 'cities' | 'playerResearch' | 'tileImprovements'>
): boolean => {
  const holder = holderOf(tile);

  return (
    tile.isLand() &&
    (holder === player || (anywhere && holder === null)) &&
    game.playerResearch.getByPlayer(player).completed(advance) &&
    game.cities.getByTile(tile) === null &&
    game.tileImprovements
      .getByTile(tile)
      .every((improvement) =>
        beside.some((Improvement) => improvement instanceof Improvement)
      )
  );
};

/** Whether one of `player`'s Radar Towers helps on `tile`. */
export const hasRadar = (
  player: Player,
  tile: Tile,
  game: Improvements
): boolean =>
  tile
    .getSurroundingArea(RADAR_REACH)
    .entries()
    .some((near) => {
      const structure = structureOn(near, game);

      return structure instanceof RadarTower && structure.player() === player;
    });
