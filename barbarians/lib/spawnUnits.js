"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.spawnUnits = exports.createUnit = void 0;
const spawnUnits_1 = require("@civ-clone/base-barbarians/lib/spawnUnits");
Object.defineProperty(exports, "createUnit", { enumerable: true, get: function () { return spawnUnits_1.createUnit; } });
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
/**
 * As `base-barbarians` has it, but for whoever may not be on that tile (`CanEnter`), such as a natural wonder's: they don't
 *  appear. It is only to be asked of a unit, so each is made before it's known.
 */
const spawnUnits = (player, tile, types, ruleRegistry, transport) => (0, spawnUnits_1.default)(player, tile, types, ruleRegistry, transport).filter((unit) => {
    const may = (0, CanEnter_1.canEnter)(unit, tile, tile, ruleRegistry);
    if (!may) {
        unit.destroy();
    }
    return may;
});
exports.spawnUnits = spawnUnits;
exports.default = exports.spawnUnits;
//# sourceMappingURL=spawnUnits.js.map