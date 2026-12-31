"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.upgradeFor = exports.buildableBy = exports.isWaiting = void 0;
const unitTable_1 = require("../unitTable");
const Types_1 = require("../Types");
const Units_1 = require("../Units");
const civilizationTable_1 = require("../../civilization/civilizationTable");
/**
 * Whether what `entry`'s unit is for isn't made yet: aircraft and missiles, which fly missions rather than move, and
 *  artillery, which only bombards. Nobody builds one until it is.
 */
const isWaiting = ({ unit, attack, bombard }) => Object.prototype.isPrototypeOf.call(Types_1.Air, unit) ||
    (attack === 0 && bombard !== undefined);
exports.isWaiting = isWaiting;
/** Whether `civilization` may build `UnitType` at all: not another's own unit, nor one its own stands in for, nor
 *  a Scout, but for an Expansionist one. */
const buildableBy = (UnitType, civilization) => {
    var _a;
    const entry = (0, unitTable_1.unitEntry)(UnitType);
    if (entry === null) {
        return true;
    }
    return (!entry.madeByWonder &&
        !(0, exports.isWaiting)(entry) &&
        (entry.unit !== Units_1.Scout ||
            ((_a = (0, civilizationTable_1.civilizationEntry)(civilization)) === null || _a === void 0 ? void 0 : _a.traits.includes('expansionist')) ===
                true) &&
        (entry.civilization === undefined || entry.civilization === civilization) &&
        !unitTable_1.unitTable.some((other) => {
            var _a, _b;
            return other.civilization === civilization &&
                ((_b = (_a = other.replaces) === null || _a === void 0 ? void 0 : _a.includes(UnitType)) !== null && _b !== void 0 ? _b : false);
        }));
};
exports.buildableBy = buildableBy;
/**
 * What `civilization` upgrades `UnitType` to. The table's chain runs through every civilization's own units, so each step
 *  that isn't this one's is passed over, and a unit its own stands in for is taken as that: Rome's Warriors become
 *  Legionaries. `null` at the chain's end.
 */
const upgradeFor = (UnitType, civilization) => {
    var _a, _b;
    const passed = new Set([UnitType]);
    let next = (_a = (0, unitTable_1.unitEntry)(UnitType)) === null || _a === void 0 ? void 0 : _a.upgradesTo;
    while (next !== undefined && !passed.has(next)) {
        const step = next;
        passed.add(step);
        if ((0, exports.buildableBy)(step, civilization)) {
            return step;
        }
        const own = unitTable_1.unitTable.find((other) => {
            var _a, _b;
            return other.civilization === civilization &&
                !passed.has(other.unit) &&
                ((_b = (_a = other.replaces) === null || _a === void 0 ? void 0 : _a.includes(step)) !== null && _b !== void 0 ? _b : false);
        });
        if (own !== undefined) {
            return own.unit;
        }
        next = (_b = (0, unitTable_1.unitEntry)(step)) === null || _b === void 0 ? void 0 : _b.upgradesTo;
    }
    return null;
};
exports.upgradeFor = upgradeFor;
//# sourceMappingURL=civilizationUnits.js.map