import {
  Barricade,
  Crater,
  Fortress,
  Irrigation,
  Mine,
  Pollution,
  Railroad,
  Road,
} from './TileImprovements';
import { instance as availableTileImprovementRegistryInstance } from '@civ-clone/core-tile-improvement/AvailableTileImprovementRegistry';

availableTileImprovementRegistryInstance.register(
  Barricade,
  Crater,
  Fortress,
  Irrigation,
  Mine,
  Pollution,
  Railroad,
  Road
);
