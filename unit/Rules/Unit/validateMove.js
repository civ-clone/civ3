"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.shortfallFactor = void 0;
const validateMove_1 = require("@civ-clone/base-unit-lifecycle/lib/validateMove");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const ValidateMove_1 = require("@civ-clone/core-unit/Rules/ValidateMove");
/** What part of a step's cost a unit must have left to be sure of it: none, as any moves at all are enough. */
exports.shortfallFactor = 0;
const getRules = () => [
    new ValidateMove_1.default('civ3-unit:unit/validate-move/enough-moves', new Criterion_1.default(validateMove_1.hasMovesFor), new Effect_1.default(validateMove_1.spendMoves)),
    // The last of its moves takes a unit onto any tile, whatever it costs.
    new ValidateMove_1.default('civ3-unit:unit/validate-move/not-enough-moves', new Criterion_1.default(validateMove_1.shortOfMovesFor), new Effect_1.default((unit) => {
        const canMove = unit.moves().value() > 0;
        unit.moves().set(0);
        return canMove;
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=validateMove.js.map