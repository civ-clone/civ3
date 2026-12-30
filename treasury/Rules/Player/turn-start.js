"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.UNIT_UPKEEP = void 0;
const unitUpkeep_1 = require("../../lib/unitUpkeep");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../Yields");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const unitTable_1 = require("../../../unit/unitTable");
/** The name the treasury's reports have what the units cost under. */
exports.UNIT_UPKEEP = 'unit-upkeep';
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
        // How many units go when the gold runs out isn't known: ours is one a turn, the one that cost the least to make.
        const [lost] = [...upkeep.paidFor].sort((a, b) => { var _a, _b, _c, _d; return ((_b = (_a = (0, unitTable_1.unitEntry)(a)) === null || _a === void 0 ? void 0 : _a.cost) !== null && _b !== void 0 ? _b : 0) - ((_d = (_c = (0, unitTable_1.unitEntry)(b)) === null || _c === void 0 ? void 0 : _c.cost) !== null && _d !== void 0 ? _d : 0); });
        treasury.set(0);
        game.engine.emit('city:unit-unsupported', lost.city(), lost);
        lost.destroy();
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map