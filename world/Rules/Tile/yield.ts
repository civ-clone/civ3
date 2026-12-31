import { Food, Production, Trade } from '../../Yields';
import { Irrigation, Mine, Railroad, Road } from '../../TileImprovements';
import { River, Shield } from '../../TerrainFeatures';
import {
  TerrainFeatureRegistry,
  instance as terrainFeatureRegistryInstance,
} from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import { resourceEntry, resourceTable } from '../../../resources/resourceTable';
import { terrainEntry, terrainTable } from '../../terrainTable';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { Yield as TileYield } from '@civ-clone/core-world/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
import hasRiver from '../../lib/river';

/** What a river adds to a tile's commerce, a shield to a Grassland's production, and a railroad to a worked tile. */
export const RIVER_COMMERCE = 1,
  BONUS_GRASSLAND_SHIELDS = 1,
  RAILROAD_BONUS = 1;

type YieldClass = new (value: number, provider?: string) => Yield;

const kinds: [YieldClass, 'food' | 'shields' | 'commerce'][] = [
  [Food, 'food'],
  [Production, 'shields'],
  [Trade, 'commerce'],
];

const improvements: [
  typeof TileImprovement,
  YieldClass,
  'irrigation' | 'mine' | 'road'
][] = [
  [Irrigation, Food, 'irrigation'],
  [Mine, Production, 'mine'],
  [Road, Trade, 'road'],
];

/** The yields `amounts` gives, those of nothing left out. */
const yieldsOf = (
  amounts: Record<'food' | 'shields' | 'commerce', number>,
  provider: string
): Yield[] =>
  kinds
    .filter(([, name]) => amounts[name] !== 0)
    .map(([YieldType, name]) => new YieldType(amounts[name], provider));

export const getRules = (
  tileImprovementRegistry: TileImprovementRegistry = tileImprovementRegistryInstance,
  terrainFeatureRegistry: TerrainFeatureRegistry = terrainFeatureRegistryInstance
): TileYield[] => {
  const has = (tile: Tile, Improvement: typeof TileImprovement): boolean =>
      tileImprovementRegistry
        .getByTile(tile)
        .some(
          (improvement: TileImprovement): boolean =>
            improvement instanceof Improvement
        ),
    featuresOf = (tile: Tile): TerrainFeature[] =>
      terrainFeatureRegistry.getByTerrain(tile.terrain());

  return [
    new TileYield(
      'civ3-world:tile/yield/terrain',
      new Criterion(
        (tile: Tile): boolean => terrainEntry(tile.terrain()) !== null
      ),
      new Effect((tile: Tile): Yield[] => {
        const entry = terrainEntry(tile.terrain())!;

        return yieldsOf(entry, entry.terrain.name);
      }),
      new Description(
        ...terrainTable.flatMap((entry) =>
          kinds
            .filter(([, name]) => entry[name] !== 0)
            .map(([YieldType, name]) => ({
              type: 'terrain_yield',
              subject: entry.terrain,
              yield: YieldType,
              value: entry[name],
            }))
        )
      )
    ),

    // A resource adds to its terrain. Everyone's city has it, whether or not its player has learned to see it, as a
    //  tile's yields are the same for every player here.
    new TileYield(
      'civ3-world:tile/yield/resource',
      new Effect((tile: Tile): Yield[] =>
        featuresOf(tile).flatMap((feature: TerrainFeature): Yield[] => {
          const entry = resourceEntry(feature);

          return entry === null ? [] : yieldsOf(entry, entry.resource.name);
        })
      ),
      new Description(
        ...resourceTable.flatMap((entry) =>
          kinds
            .filter(([, name]) => entry[name] !== 0)
            .map(([YieldType, name]) => ({
              type: 'terrain_yield',
              subject: entry.resource,
              yield: YieldType,
              value: entry[name],
            }))
        )
      )
    ),

    new TileYield(
      'civ3-world:tile/yield/bonus-grassland',
      new Criterion((tile: Tile): boolean =>
        featuresOf(tile).some((feature) => feature instanceof Shield)
      ),
      new Effect(
        (): Yield => new Production(BONUS_GRASSLAND_SHIELDS, Shield.name)
      )
    ),

    new TileYield(
      'civ3-world:tile/yield/river',
      new Criterion((tile: Tile): boolean =>
        hasRiver(tile, terrainFeatureRegistry)
      ),
      new Effect((): Yield => new Trade(RIVER_COMMERCE, River.name)),
      new Description({
        type: 'terrain_yield',
        subject: River,
        yield: Trade,
        value: RIVER_COMMERCE,
      })
    ),

    ...improvements.map(
      ([Improvement, YieldType, name]): TileYield =>
        new TileYield(
          `civ3-world:tile/yield/${name}`,
          new Criterion(
            (tile: Tile): boolean =>
              (terrainEntry(tile.terrain())?.[name] ?? 0) > 0 &&
              has(tile, Improvement)
          ),
          new Effect(
            (tile: Tile): Yield =>
              new YieldType(
                terrainEntry(tile.terrain())![name],
                Improvement.name
              )
          ),
          new Description(
            ...terrainTable
              .filter((entry) => entry[name] > 0)
              .map((entry) => ({
                type: 'improvement_yield',
                subject: entry.terrain,
                yield: YieldType,
                value: entry[name],
                improvement: Improvement,
              }))
          )
        )
    ),

    // A railroad adds to what irrigation or a mine already gives: nothing on a tile with neither.
    ...improvements.slice(0, 2).map(
      ([Improvement, YieldType, name]): TileYield =>
        new TileYield(
          `civ3-world:tile/yield/railroad/${name}`,
          new Criterion(
            (tile: Tile): boolean =>
              has(tile, Railroad) &&
              (terrainEntry(tile.terrain())?.[name] ?? 0) > 0 &&
              has(tile, Improvement)
          ),
          new Effect((): Yield => new YieldType(RAILROAD_BONUS, Railroad.name)),
          new Description(
            ...terrainTable
              .filter((entry) => entry[name] > 0)
              .map((entry) => ({
                type: 'improvement_yield',
                subject: entry.terrain,
                yield: YieldType,
                value: RAILROAD_BONUS,
                improvement: Railroad,
              }))
          )
        )
    ),
  ];
};

export default getRules;
