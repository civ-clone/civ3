"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const GameResultRegistry_1 = require("@civ-clone/core-turn-based-game/GameResultRegistry");
const PlayerRegistry_1 = require("@civ-clone/core-player/PlayerRegistry");
const PlayerWorldRegistry_1 = require("@civ-clone/core-player-world/PlayerWorldRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Year_1 = require("@civ-clone/core-game-year/Year");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const endGame_1 = require("@civ-clone/core-turn-based-game/lib/endGame");
const conquest_1 = require("@civ-clone/base-game-end/lib/conquest");
const scoring_1 = require("../../lib/scoring");
const year_1 = require("@civ-clone/base-game-end/lib/year");
/** The endings looked for once every player has moved. The first to apply ends the game, and none applies after it. */
const getRules = (playerRegistry = PlayerRegistry_1.instance, playerWorldRegistry = PlayerWorldRegistry_1.instance, gameResultRegistry = GameResultRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, year = Year_1.instance) => [
    // One civilization is left of several, whoever destroyed the rest. The barbarians don't count.
    new End_1.default('civ3-game-end:turn/end/conquest', new Criterion_1.default(() => (0, conquest_1.isConquest)(playerRegistry, playerWorldRegistry, ruleRegistry)), new Effect_1.default((turn) => {
        (0, endGame_1.default)('conquest', (0, conquest_1.conqueror)(playerRegistry, ruleRegistry), gameResultRegistry, ruleRegistry, turn);
    })),
    // The final year has come: the dynasty ends, and no one wins.
    new End_1.default('civ3-game-end:turn/end/date', new Criterion_1.default((turn) => (0, year_1.yearReached)(year, turn.value(), scoring_1.END_YEAR)), new Effect_1.default((turn) => {
        (0, endGame_1.default)('date', null, gameResultRegistry, ruleRegistry, turn);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=end.js.map