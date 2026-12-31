"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const UnitImprovements_1 = require("./UnitImprovements");
const MovedThisTurn_1 = require("@civ-clone/base-unit-healing/lib/MovedThisTurn");
const AvailableUnitImprovementRegistry_1 = require("@civ-clone/core-unit-improvement/AvailableUnitImprovementRegistry");
AvailableUnitImprovementRegistry_1.instance.register(UnitImprovements_1.Conscript, UnitImprovements_1.Elite, UnitImprovements_1.Fortified, 
// Marks a unit that moved, which won't heal: a save has to be able to name it.
MovedThisTurn_1.default, UnitImprovements_1.Veteran, UnitImprovements_1.Victorious);
//# sourceMappingURL=registerUnitImprovements.js.map