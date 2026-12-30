import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
/** The terrains a civilization may start on. */
export declare const startTerrains: (typeof Terrain)[];
/** What one tile is worth to a city: what it makes, and what irrigation or a mine would add, whichever is better. */
export declare const tileWorth: (
  tile: Tile,
  terrainFeatureRegistry?: TerrainFeatureRegistry
) => number;
/**
 * What a tile is worth as a city's site, from 8 to 15 on a terrain a civilization may start on, and 0 elsewhere or on
 *  the two rows nearest either pole. The tiles a city there would work are counted, the nearest twice over and its own
 *  four times, with more for fresh water, without which a town stops growing at 6. The scale is the one the site search
 *  (`Rules/Player/pick-start-tile`) already asks for; the program's own isn't known.
 */
export declare const siteValue: (
  tile: Tile,
  terrainFeatureRegistry?: TerrainFeatureRegistry
) => number;
export default siteValue;
