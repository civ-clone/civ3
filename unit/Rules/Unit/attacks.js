"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.mayAttackAgain = void 0;
const Actions_1 = require("../../Actions");
const battles_1 = require("../../lib/battles");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Destroyed_1 = require("@civ-clone/core-unit/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const unitTable_1 = require("../../unitTable");
/** Whether `unit` may attack again this turn: once is all but a few have. What moves it has left, it may still make. */
const mayAttackAgain = (unit, game) => {
    var _a, _b, _c;
    return ((_c = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.abilities) === null || _b === void 0 ? void 0 : _b.includes('blitz')) !== null && _c !== void 0 ? _c : false) ||
        battles_1.attacks.of(unit, game) === 0;
};
exports.mayAttackAgain = mayAttackAgain;
const getRules = (game) => [
    new Moved_1.default('civ3-unit:unit/moved/attacked', new High_1.default(), new Criterion_1.default((unit, action) => action instanceof Actions_1.Attack || action instanceof Actions_1.SneakAttack), new Effect_1.default((unit) => {
        // One that died of it is asked nothing again.
        if (!unit.destroyed()) {
            battles_1.attacks.add(unit, game);
        }
    })),
    new Destroyed_1.default('civ3-unit:unit/destroyed/forget-battles', new Effect_1.default((unit) => {
        battles_1.attacks.forget(unit, game);
        battles_1.wins.forget(unit, game);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=attacks.js.map