"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAvailableSpecialists = void 0;
const specialists_1 = require("./lib/specialists");
/**
 * Offers Civilization III's specialists in `availableSpecialistRegistry`, in the order a player cycles through them, starting with
 * the kind a citizen becomes when taken off a tile. Kinds already there are left alone, so registering a game twice
 * doesn't add them twice.
 */
const registerAvailableSpecialists = (availableSpecialistRegistry) => availableSpecialistRegistry.register(...specialists_1.specialistTable
    .map(({ specialist }) => specialist)
    .filter((SpecialistType) => !availableSpecialistRegistry.includes(SpecialistType)));
exports.registerAvailableSpecialists = registerAvailableSpecialists;
exports.default = exports.registerAvailableSpecialists;
//# sourceMappingURL=registerAvailableSpecialists.js.map