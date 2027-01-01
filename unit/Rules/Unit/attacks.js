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
const abilities_1 = require("../../lib/abilities");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const unseen_1 = require("../../lib/unseen");
/** Whether `unit` may attack again this turn: once is all but a few have. What moves it has left, it may still make. */
const mayAttackAgain = (unit, game) => (0, abilities_1.default)(unit, 'blitz', game) || battles_1.attacks.of(unit, game) === 0;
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
    // After they're announced, as whoever hears of it asks who knew it was there.
    new Moved_1.default('civ3-unit:unit/moved/forget-found', new Priorities_1.Low(), new Criterion_1.default((unit, action) => unit.tile() !== action.from()), new Effect_1.default((unit) => (0, unseen_1.forgetFound)(unit, game))),
    new Destroyed_1.default('civ3-unit:unit/destroyed/forget-found', new Priorities_1.Low(), new Effect_1.default((unit) => (0, unseen_1.forgetFound)(unit, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=attacks.js.map