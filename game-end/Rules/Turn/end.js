"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const victory_1 = require("../../lib/victory");
const conquest_1 = require("@civ-clone/base-game-end/lib/conquest");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const scoring_1 = require("../../lib/scoring");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const endGame_1 = require("@civ-clone/core-turn-based-game/lib/endGame");
const rank_1 = require("@civ-clone/core-power/lib/rank");
const year_1 = require("@civ-clone/base-game-end/lib/year");
/** The endings looked for once every player has moved. The first to apply ends the game, and none applies after it. */
const getRules = (game) => {
    const end = (reason, winner, turn) => {
        (0, endGame_1.default)(reason, winner, game.gameResult, game.rules, turn);
    }, 
    // Whoever `wins`, if anybody does.
    wonBy = (reason, winner) => new End_1.default(`civ3-game-end:turn/end/${reason}`, new Criterion_1.default(() => game.gameResult.get() === null), new Effect_1.default((turn) => {
        var _a;
        const player = (_a = winner(turn)) !== null && _a !== void 0 ? _a : null;
        if (player !== null) {
            end(reason, player, turn);
        }
    }));
    return [
        // One civilization is left of several, whoever destroyed the rest. The barbarians don't count.
        new End_1.default('civ3-game-end:turn/end/conquest', new Criterion_1.default(() => (0, conquest_1.isConquest)(game.players, game.playerWorlds, game.rules)), new Effect_1.default((turn) => end('conquest', (0, conquest_1.conqueror)(game.players, game.rules), turn))),
        wonBy('domination', () => (0, victory_1.contenders)(game).find((player) => (0, victory_1.dominates)(player, game))),
        wonBy('culture', () => (0, victory_1.contenders)(game).find((player) => (0, victory_1.winsByCulture)(player, game))),
        wonBy('diplomacy', (turn) => (0, victory_1.elected)(turn.value(), game)),
        // The final year has come, and the highest score wins.
        new End_1.default('civ3-game-end:turn/end/date', new Criterion_1.default((turn) => (0, year_1.yearReached)(game.year, turn.value(), scoring_1.END_YEAR)), new Effect_1.default((turn) => { var _a; return end('date', (_a = (0, rank_1.rankings)((0, victory_1.contenders)(game), game.rules)[0]) !== null && _a !== void 0 ? _a : null, turn); })),
        // The United Nations voted, and nobody won by that or anything else: whoever stood or voted hears it came to nothing.
        //  Last, and asked as it applies, as every criterion is asked before any of the endings above is.
        new End_1.default('civ3-game-end:turn/end/inconclusive-vote', new Effect_1.default((turn) => {
            const votes = (0, victory_1.votesOn)(turn.value(), game);
            if (votes.length > 0 && game.gameResult.get() === null) {
                game.engine.emit('united-nations:inconclusive', (0, victory_1.standingOn)(turn.value(), game), votes);
            }
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=end.js.map