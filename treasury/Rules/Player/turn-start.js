"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.UNIT_UPKEEP = void 0;
const unitUpkeep_1 = require("../../lib/unitUpkeep");
const SmallWonders_1 = require("../../../wonder/SmallWonders");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const isHuman_1 = require("../../../difficulty/isHuman");
const buildings_1 = require("../../../city-improvement/lib/buildings");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../Yields");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const unitTable_1 = require("../../../unit/unitTable");
/** The name the treasury's reports have what the units cost under. */
exports.UNIT_UPKEEP = 'unit-upkeep';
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
        // A computer player gives up a building and a unit in turn; people give up all the buildings they can first.
        const building = (0, isHuman_1.default)(player, game.clients) || game.turn.value() % 2 === 0
            ? dearestBuilding(player, game)
            : null;
        if (building !== null) {
            const city = building.city();
            game.cityImprovements.unregister(building);
            game.engine.emit('city:unsupported-improvement', city, building);
            return;
        }
        // How many units go when the gold runs out isn't known: ours is one a turn, the one that cost the least to make.
        const [lost] = [...upkeep.paidFor].sort((a, b) => { var _a, _b, _c, _d; return ((_b = (_a = (0, unitTable_1.unitEntry)(a)) === null || _a === void 0 ? void 0 : _a.cost) !== null && _b !== void 0 ? _b : 0) - ((_d = (_c = (0, unitTable_1.unitEntry)(b)) === null || _c === void 0 ? void 0 : _c.cost) !== null && _d !== void 0 ? _d : 0); });
        // Not `unit:unsupported`, which is told by the city that kept it: here the treasury does, whatever its city.
        game.engine.emit('unit:unpaid', lost);
        lost.destroy();
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map