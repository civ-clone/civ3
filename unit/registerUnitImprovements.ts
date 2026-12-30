import {
  Conscript,
  Elite,
  Fortified,
  Veteran,
  Victorious,
} from './UnitImprovements';
import { instance as availableUnitImprovementRegistryInstance } from '@civ-clone/core-unit-improvement/AvailableUnitImprovementRegistry';

availableUnitImprovementRegistryInstance.register(
  Conscript,
  Elite,
  Fortified,
  Veteran,
  Victorious
);
