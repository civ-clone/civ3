import {
  Conscript,
  Elite,
  Fortified,
  Veteran,
  Victorious,
} from './UnitImprovements';
import MovedThisTurn from '@civ-clone/base-unit-healing/lib/MovedThisTurn';
import { instance as availableUnitImprovementRegistryInstance } from '@civ-clone/core-unit-improvement/AvailableUnitImprovementRegistry';

availableUnitImprovementRegistryInstance.register(
  Conscript,
  Elite,
  Fortified,
  // Marks a unit that moved, which won't heal: a save has to be able to name it.
  MovedThisTurn,
  Veteran,
  Victorious
);
