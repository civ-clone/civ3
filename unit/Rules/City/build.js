"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const civilizationUnits_1 = require("../../lib/civilizationUnits");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Types_1 = require("../../Types");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const deriveBuildRules_1 = require("../../../city/lib/deriveBuildRules");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const buildRules_1 = require("@civ-clone/base-unit-build/lib/buildRules");
const unitTable_1 = require("../../unitTable");
const extendsType = (Type, BuildItem) => Object.prototype.isPrototypeOf.call(Type, BuildItem), isUnit = new Criterion_1.default((city, BuildItem) => extendsType(Unit_1.default, BuildItem)), notBarbarian = new Criterion_1.default((city) => !(0, isBarbarian_1.default)(city.player())), civilizationOf = (player) => player.civilization().constructor;
/**
 * Which units a city may build, besides what each needs (`Requirements`): ships only on the coast, its civilization's own
 *  units in place of those they stand in for, and none that it could build the replacement for. That last goes all the
 *  way up: Warriors go once either Swordsmen or what those become can be built, but stay for a city with no iron.
 */
const getRules = (game) => {
    const has = (0, deriveBuildRules_1.cityHas)(game), canBuild = (city, UnitType) => {
        const { advance, resources = [] } = (0, unitTable_1.unitEntry)(UnitType);
        return ((advance === undefined || has(city, advance, 'player')) &&
            resources.every((resource) => has(city, resource, 'city')) &&
            (!extendsType(Types_1.Naval, UnitType) || city.tile().isCoast()));
    };
    return [
        (0, buildRules_1.navalNeedsCoastRule)('civ3-unit'),
        new Build_1.Build('civ3-unit:city/build/own-units', Unit_1.default, notBarbarian, isUnit, new Effect_1.default((city, BuildItem) => new Criterion_1.default(() => (0, civilizationUnits_1.buildableBy)(BuildItem, civilizationOf(city.player()))))),
        new Build_1.Build('civ3-unit:city/build/not-replaced', Unit_1.default, notBarbarian, isUnit, new Effect_1.default((city, BuildItem) => new Criterion_1.default(() => {
            const civilization = civilizationOf(city.player());
            for (let next = (0, civilizationUnits_1.upgradeFor)(BuildItem, civilization); next !== null; next = (0, civilizationUnits_1.upgradeFor)(next, civilization)) {
                if (canBuild(city, next)) {
                    return false;
                }
            }
            return true;
        }))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map