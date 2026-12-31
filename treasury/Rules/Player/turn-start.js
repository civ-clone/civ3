"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.UNIT_UPKEEP = void 0;
const unitUpkeep_1 = require("../../lib/unitUpkeep");
const SmallWonders_1 = require("../../../wonder/SmallWonders");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const Transport_1 = require("@civ-clone/core-unit-transport/Transport");
const isHuman_1 = require("../../../difficulty/isHuman");
const buildings_1 = require("../../../city-improvement/lib/buildings");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../Yields");
const Types_1 = require("../../../unit/Types");
const NonCombatant_1 = require("@civ-clone/base-unit-trait-non-combatant/NonCombatant");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const unitTable_1 = require("../../../unit/unitTable");
/** The name the treasury's reports have what the units cost under. */
exports.UNIT_UPKEEP = 'unit-upkeep';
/** Whether `unit` is there to fight, guns that only bombard among them. */
const fights = (unit) => {
    const entry = (0, unitTable_1.unitEntry)(unit);
    return (entry !== null &&
        (entry.attack + entry.defence > 0 || entry.bombard !== undefined));
};
/** The building of `player`'s that costs most to keep: no Wonder, and nothing that brings gold in. */
const dearestBuilding = (player, game) => {
    var _a, _b;
    return (_b = (_a = (0, buildings_1.playerBuildings)(player, game)
        .filter(({ entry, source }) => {
        var _a;
        return ((_a = entry.upkeep) !== null && _a !== void 0 ? _a : 0) > 0 &&
            entry.taxPercent === undefined &&
            !(source instanceof Wonder_1.default) &&
            !(source instanceof SmallWonders_1.SmallWonder);
    })
        .sort((a, b) => b.entry.upkeep - a.entry.upkeep)[0]) === null || _a === void 0 ? void 0 : _a.source) !== null && _b !== void 0 ? _b : null;
};
/** Whether another of its player's can hold the tile `unit` is on: on land, somebody on foot or on wheels. */
const isRelieved = (unit, { units }) => units
    .getByTile(unit.tile())
    .some((other) => other !== unit &&
    !other.destroyed() &&
    other.player() === unit.player() &&
    (other instanceof Types_1.Land || !unit.tile().isLand()) &&
    !other.hasTrait(NonCombatant_1.default) &&
    other.defence().value() > 0);
const useOf = (unit, game) => !fights(unit) ||
    ((0, Transport_1.isTransport)(unit) && unit.hasCargo())
    ? 2 /* Use.needed */
    : isRelieved(unit, game)
        ? 0 /* Use.spare */
        : 1 /* Use.fighter */;
/**
 * Which of `paidFor` goes when the gold runs out, and how many, isn't known. Ours is one a turn: the least of `Use`, and of
 *  those the one that cost the least to make, the worse defender first. Workers cost less than nearly anybody, and nobody
 *  could pay for more without them.
 */
const leastUseful = (paidFor, game) => {
    const uses = new Map(paidFor.map((unit) => [unit, useOf(unit, game)]));
    const [lost] = [...paidFor].sort((a, b) => {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        return uses.get(a) - uses.get(b) ||
            ((_b = (_a = (0, unitTable_1.unitEntry)(a)) === null || _a === void 0 ? void 0 : _a.cost) !== null && _b !== void 0 ? _b : 0) - ((_d = (_c = (0, unitTable_1.unitEntry)(b)) === null || _c === void 0 ? void 0 : _c.cost) !== null && _d !== void 0 ? _d : 0) ||
            ((_f = (_e = (0, unitTable_1.unitEntry)(a)) === null || _e === void 0 ? void 0 : _e.defence) !== null && _f !== void 0 ? _f : 0) - ((_h = (_g = (0, unitTable_1.unitEntry)(b)) === null || _g === void 0 ? void 0 : _g.defence) !== null && _h !== void 0 ? _h : 0);
    });
    return [lost, uses.get(lost)];
};
/** After the cities' gold is in (the trade rates' `TurnStart` is `High`), a player pays for the units they keep. */
const getRules = (game) => [
    new TurnStart_1.default('civ3-treasury:player/turn-start/unit-upkeep', new Effect_1.default((player) => {
        const upkeep = (0, unitUpkeep_1.unitUpkeep)(player, game), due = (0, unitUpkeep_1.unitGold)(upkeep);
        if (due === 0) {
            return;
        }
        const treasury = game.playerTreasuries.getByPlayerAndType(player, Yields_1.Gold);
        if (treasury.value() >= due) {
            treasury.subtract(new Yields_1.Gold(due, exports.UNIT_UPKEEP));
            return;
        }
        treasury.set(0);
        // A computer player gives up a building and a unit in turn, but no building while it has units to spare; people give
        //  up all the buildings they can first.
        const [lost, use] = leastUseful(upkeep.paidFor, game), building = (0, isHuman_1.default)(player, game.clients) ||
            (game.turn.value() % 2 === 0 && use !== 0 /* Use.spare */)
            ? dearestBuilding(player, game)
            : null;
        if (building !== null) {
            const city = building.city();
            game.cityImprovements.unregister(building);
            game.engine.emit('city:unsupported-improvement', city, building);
            return;
        }
        // Not `unit:unsupported`, which is told by the city that kept it: here the treasury does, whatever its city.
        game.engine.emit('unit:unpaid', lost);
        lost.destroy();
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map