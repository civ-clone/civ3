import { Engine } from '@civ-clone/core-engine/Engine';
import { GoodyHutRegistry } from '@civ-clone/core-goody-hut/GoodyHutRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import PickStartTile from '@civ-clone/core-world-generator/Rules/PickStartTile';
import LandMass from '@civ-clone/core-world/LandMass';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
export declare const minimumBuildableTiles = 32;
export type SiteOptions = {
  width: number;
  height: number;
  landMasses: LandMass[];
  away: Tile[];
  goodyHutRegistry: GoodyHutRegistry;
  terrainFeatureRegistry: TerrainFeatureRegistry;
  randomNumberGenerator: () => number;
  room?: number;
  /** How far from each of `away` a site is looked for first: 10 unless given. */
  distance?: number;
  excludes?: (tile: Tile, landMass: LandMass) => boolean;
  /**
   * Whether only a site by the sea will do, for as long as there's one far enough from each of `away`. With none, they're
   *  put closer together, by the sea where one is as good as another.
   */
  bySea?: boolean;
  /** Where to be near: one of the nearest quarter of the sites is taken. */
  near?: Tile[];
  ruleRegistry?: RuleRegistry;
};
export declare const pickSite: ({
  width,
  height,
  landMasses,
  away,
  goodyHutRegistry,
  terrainFeatureRegistry,
  randomNumberGenerator,
  room: roomAsked,
  distance,
  excludes,
  bySea,
  near,
  ruleRegistry,
}: SiteOptions) => Tile | undefined;
/**
 * Where the next civilization starts (`pickSite`): at least the world size's distance from every start square already used, on a continent
 * with 32 Grassland, Plains or River squares. `undefined` when no square passes even the last step: no land away from
 * the edges, with no hut and no start on it, on a continent with any Grassland, Plains or River. `wishes` are what the
 * civilization's own start asks for: the sea, for one good at sailing, and its own culture's others close by.
 */
export declare const pickStartTile: (
  world: World,
  usedStartSquares: Tile[],
  goodyHutRegistry: GoodyHutRegistry,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number,
  ruleRegistry?: RuleRegistry,
  wishes?: Pick<SiteOptions, 'bySea' | 'near'>
) => Tile | undefined;
export declare const getRules: (
  engine?: Engine,
  randomNumberGenerator?: () => number,
  goodyHutRegistry?: GoodyHutRegistry,
  terrainFeatureRegistry?: TerrainFeatureRegistry,
  ruleRegistry?: RuleRegistry
) => PickStartTile[];
export default getRules;
