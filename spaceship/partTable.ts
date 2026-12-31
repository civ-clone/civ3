import { Aluminium, Rubber, Uranium } from '../world/TerrainFeatures';
import {
  Laser,
  Robotics,
  Satellites,
  SpaceFlight,
  Superconductor,
  SyntheticFibers,
} from '../science/Advances';
import {
  SpaceshipCasing,
  SpaceshipCockpit,
  SpaceshipDockingBay,
  SpaceshipEngine,
  SpaceshipFuelCells,
  SpaceshipLifeSupport,
  SpaceshipPartyLounge,
  SpaceshipStasisChamber,
  SpaceshipStorage,
  SpaceshipThrusters,
} from './Parts';
import Advance from '@civ-clone/core-science/Advance';
import Part from '@civ-clone/core-spaceship/Part';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';

export interface PartEntry {
  part: typeof Part;
  cost: number;
  advance: typeof Advance;
  resources: (typeof TerrainFeature)[];
}

const part = (
  part: typeof Part,
  cost: number,
  advance: typeof Advance,
  ...resources: (typeof TerrainFeature)[]
): PartEntry => ({ part, cost, advance, resources });

/** The ten parts of a spaceship, one of each, in the rules' order. */
export const partTable: PartEntry[] = [
  part(SpaceshipThrusters, 320, Satellites, Aluminium),
  part(SpaceshipEngine, 640, SpaceFlight, Aluminium),
  part(SpaceshipDockingBay, 160, SpaceFlight, Aluminium),
  part(SpaceshipCockpit, 320, SpaceFlight, Aluminium),
  part(SpaceshipFuelCells, 160, Superconductor, Uranium),
  part(SpaceshipLifeSupport, 320, Superconductor, Aluminium),
  part(SpaceshipStasisChamber, 320, Robotics, Aluminium, Uranium),
  part(SpaceshipStorage, 160, SyntheticFibers, Aluminium),
  part(SpaceshipPartyLounge, 160, Laser, Aluminium),
  part(SpaceshipCasing, 640, SyntheticFibers, Aluminium, Rubber),
];

export default partTable;
