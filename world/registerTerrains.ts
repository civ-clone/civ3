import { terrainTable } from './terrainTable';
import { instance as terrainRegistryInstance } from '@civ-clone/core-terrain/TerrainRegistry';

terrainRegistryInstance.register(
  ...terrainTable.map(({ terrain }) => terrain)
);
