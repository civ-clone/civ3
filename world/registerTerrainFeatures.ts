import { River, Shield } from './TerrainFeatures';
import { instance as availableTerrainFeatureRegistryInstance } from '@civ-clone/core-terrain-feature/AvailableTerrainFeatureRegistry';
import { resourceTable } from '../resources/resourceTable';

availableTerrainFeatureRegistryInstance.register(
  ...resourceTable.map(({ resource }) => resource),
  River,
  Shield
);
