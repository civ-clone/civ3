"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const TerrainFeatures_1 = require("./TerrainFeatures");
const AvailableTerrainFeatureRegistry_1 = require("@civ-clone/core-terrain-feature/AvailableTerrainFeatureRegistry");
const resourceTable_1 = require("../resources/resourceTable");
AvailableTerrainFeatureRegistry_1.instance.register(...resourceTable_1.resourceTable.map(({ resource }) => resource), TerrainFeatures_1.River, TerrainFeatures_1.Shield);
//# sourceMappingURL=registerTerrainFeatures.js.map