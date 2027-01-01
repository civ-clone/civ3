"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.spareUnits = exports.isForWar = exports.isFighterType = exports.overBudget = exports.AT_WAR = exports.FOR_UNITS = void 0;
const garrison_1 = require("./garrison");
const unitUpkeep_1 = require("../../treasury/lib/unitUpkeep");
const Units_1 = require("../../unit/Units");
const Transport_1 = require("@civ-clone/core-unit-transport/Transport");
const Types_1 = require("../../unit/Types");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const enemies_1 = require("../../bombard/lib/enemies");
const outOfDate_1 = require("./outOfDate");
const unitTable_1 = require("../../unit/unitTable");
/** What a computer player's units may cost it a turn, in gold for each of its citizens: about a fifth of its trade. */
exports.FOR_UNITS = 0.2;
/** How many times that it goes to while it has a war on. */
exports.AT_WAR = 2;
const atWar = (player, game) => game.players
    .entries()
    .some((other) => other !== player && !(0, isBarbarian_1.default)(other) && (0, enemies_1.default)(player, other, game));
/** How much more `player`'s units cost than it can well afford, in gold a turn: nothing or less where it could keep more. */
const overBudget = (player, game) => {
    const cost = (0, unitUpkeep_1.unitGold)((0, unitUpkeep_1.unitUpkeep)(player, game));
    if (cost === 0) {
        return 0;
    }
    const citizens = game.cities
        .getByPlayer(player)
        .reduce((total, city) => total + game.cityGrowth.getByCity(city).size(), 0);
    return cost - citizens * exports.FOR_UNITS * (atWar(player, game) ? exports.AT_WAR : 1);
};
exports.overBudget = overBudget;
/** Whether `UnitType` is made to fight, on land. */
const isFighterType = (UnitType) => {
    const entry = (0, unitTable_1.unitEntry)(UnitType);
    return (entry !== null &&
        Object.prototype.isPrototypeOf.call(Types_1.Land, UnitType) &&
        entry.attack + entry.defence > 0);
};
exports.isFighterType = isFighterType;
/** Whether `UnitType` is made to fight or fire, by land, sea or air, and not only to carry others. */
const isForWar = (UnitType) => {
    var _a, _b, _c;
    return (0, exports.isFighterType)(UnitType) ||
        ((_c = (_b = (_a = (0, unitTable_1.unitEntry)(UnitType)) === null || _a === void 0 ? void 0 : _a.jobs) === null || _b === void 0 ? void 0 : _b.some((job) => ['airSuperiority', 'artillery', 'bombing', 'warship'].includes(job))) !== null && _c !== void 0 ? _c : false);
};
exports.isForWar = isForWar;
/**
 * The units in `player`'s cities it could do without, none of them aboard a ship or a ship with anybody aboard, those there's better than first and then the cheapest: no city is left
 *  short of guards, and while there's a war on whoever attacks better than they defend stays.
 */
const spareUnits = (player, game) => {
    const warring = atWar(player, game), worth = (unit) => { var _a, _b; return (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.cost) !== null && _b !== void 0 ? _b : 0; };
    return game.cities
        .getByPlayer(player)
        .flatMap((city) => game.units
        .getByTile(city.tile())
        .filter((unit) => {
        var _a;
        return unit.player() === player &&
            !unit.destroyed() &&
            !(0, garrison_1.isAboard)(unit) &&
            !(unit instanceof Units_1.ArmyUnit) &&
            !((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.neverBuilt) &&
            (0, exports.isForWar)(unit.sourceClass()) &&
            !((0, Transport_1.isTransport)(unit) && unit.hasCargo()) &&
            ((0, garrison_1.isGuard)(unit) || !warring) &&
            (0, garrison_1.canLeave)(unit, city, game);
    }))
        .map((unit) => [unit, (0, outOfDate_1.default)(unit, game)])
        .sort(([a, old], [b, older]) => +older - +old || worth(a) - worth(b))
        .map(([unit]) => unit);
};
exports.spareUnits = spareUnits;
//# sourceMappingURL=budget.js.map