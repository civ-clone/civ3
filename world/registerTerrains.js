"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const terrainTable_1 = require("./terrainTable");
const TerrainRegistry_1 = require("@civ-clone/core-terrain/TerrainRegistry");
TerrainRegistry_1.instance.register(...terrainTable_1.terrainTable.map(({ terrain }) => terrain));
//# sourceMappingURL=registerTerrains.js.map