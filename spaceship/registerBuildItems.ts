import { instance as availableCityBuildItemsRegistryInstance } from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import partTable from './partTable';

availableCityBuildItemsRegistryInstance.register(
  ...partTable.map(({ part }) => part)
);
