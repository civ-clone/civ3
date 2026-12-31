"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.partTable = void 0;
const TerrainFeatures_1 = require("../world/TerrainFeatures");
const Advances_1 = require("../science/Advances");
const Parts_1 = require("./Parts");
const part = (part, cost, advance, ...resources) => ({ part, cost, advance, resources });
/** The ten parts of a spaceship, one of each, in the rules' order. */
exports.partTable = [
    part(Parts_1.SpaceshipThrusters, 320, Advances_1.Satellites, TerrainFeatures_1.Aluminium),
    part(Parts_1.SpaceshipEngine, 640, Advances_1.SpaceFlight, TerrainFeatures_1.Aluminium),
    part(Parts_1.SpaceshipDockingBay, 160, Advances_1.SpaceFlight, TerrainFeatures_1.Aluminium),
    part(Parts_1.SpaceshipCockpit, 320, Advances_1.SpaceFlight, TerrainFeatures_1.Aluminium),
    part(Parts_1.SpaceshipFuelCells, 160, Advances_1.Superconductor, TerrainFeatures_1.Uranium),
    part(Parts_1.SpaceshipLifeSupport, 320, Advances_1.Superconductor, TerrainFeatures_1.Aluminium),
    part(Parts_1.SpaceshipStasisChamber, 320, Advances_1.Robotics, TerrainFeatures_1.Aluminium, TerrainFeatures_1.Uranium),
    part(Parts_1.SpaceshipStorage, 160, Advances_1.SyntheticFibers, TerrainFeatures_1.Aluminium),
    part(Parts_1.SpaceshipPartyLounge, 160, Advances_1.Laser, TerrainFeatures_1.Aluminium),
    part(Parts_1.SpaceshipCasing, 640, Advances_1.SyntheticFibers, TerrainFeatures_1.Aluminium, TerrainFeatures_1.Rubber),
];
exports.default = exports.partTable;
//# sourceMappingURL=partTable.js.map