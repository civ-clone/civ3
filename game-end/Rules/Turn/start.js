"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Engine_1 = require("@civ-clone/core-engine/Engine");
const GameResultRegistry_1 = require("@civ-clone/core-turn-based-game/GameResultRegistry");
const scoring_1 = require("../../lib/scoring");
const Year_1 = require("@civ-clone/core-game-year/Year");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Start_1 = require("@civ-clone/core-turn-based-game/Rules/Start");
const year_1 = require("@civ-clone/base-game-end/lib/year");
const getRules = (gameResultRegistry = GameResultRegistry_1.instance, year = Year_1.instance, engine = Engine_1.instance) => [
    // Once, on the turn the year comes this near the end.
    new Start_1.default('civ3-game-end:turn/start/retirement-warning', new Criterion_1.default(() => gameResultRegistry.get() === null), new Criterion_1.default((turn) => {
        const warningYear = scoring_1.END_YEAR - scoring_1.RETIREMENT_WARNING_YEARS;
        return (0, year_1.yearCrossed)(year, turn.value(), warningYear);
    }), new Effect_1.default(() => {
        engine.emit('game:retirement-warning', scoring_1.END_YEAR);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=start.js.map