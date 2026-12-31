import { BuildStructure } from '../Actions';
import Action from '@civ-clone/core-unit/Action';
import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Structure from '../Structure';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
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
export declare const structureTable: StructureEntry[];
/** How far, in tiles, an Outpost sees, and on higher ground. */
export declare const outpostSight: (tile: Tile) => number;
/** How far, in tiles, a Radar Tower helps, and how much, in percent. */
export declare const RADAR_REACH = 2;
export declare const RADAR = 25;
type Improvements = Pick<Game, 'tileImprovements'>;
export declare const structureOn: (
  tile: Tile,
  { tileImprovements }: Improvements
) => Structure | null;
/** Whether `Improvement` could be on `tile` with the structure there, if there is one. */
export declare const standsBeside: (
  tile: Tile,
  Improvement: typeof TileImprovement,
  game: Improvements
) => boolean;
/** Where `player` has an Outpost. */
export declare const outpostsOf: (
  player: Player,
  { tileImprovements }: Improvements
) => Tile[];
/** Whose colony or structure is on `tile`, which is theirs even where the land is nobody's. */
export declare const builderOn: (
  tile: Tile,
  { tileImprovements }: Improvements
) => Player | null;
export declare const isAirfieldOf: (
  player: Player,
  tile: Tile,
  game: Improvements
) => boolean;
/** Whether `player` could have what `entry` lists put up on `tile`. */
export declare const mayBuild: (
  { advance, anywhere, beside }: StructureEntry,
  player: Player,
  tile: Tile,
  game: Pick<Game, 'cities' | 'playerResearch' | 'tileImprovements'>
) => boolean;
/** Whether one of `player`'s Radar Towers helps on `tile`. */
export declare const hasRadar: (
  player: Player,
  tile: Tile,
  game: Improvements
) => boolean;
export {};
