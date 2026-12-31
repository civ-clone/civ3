"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityCanBuild = void 0;
const Types_1 = require("../Types");
const deriveBuildRules_1 = require("../../city/lib/deriveBuildRules");
const unitTable_1 = require("../unitTable");
/** Whether a city has all that a type of unit needs: its advance, its resources and, for a ship, the coast. */
const cityCanBuild = (game) => {
    const has = (0, deriveBuildRules_1.cityHas)(game);
    return (city, UnitType) => {
        const { advance, resources = [] } = (0, unitTable_1.unitEntry)(UnitType);
        return ((advance === undefined || has(city, advance, 'player')) &&
            resources.every((resource) => has(city, resource, 'city')) &&
            (!Object.prototype.isPrototypeOf.call(Types_1.Naval, UnitType) ||
                city.tile().isCoast()));
    };
};
exports.cityCanBuild = cityCanBuild;
exports.default = exports.cityCanBuild;
//# sourceMappingURL=cityCanBuild.js.map