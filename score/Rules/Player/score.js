"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.turnScore = exports.landHeld = void 0;
const calculateCitizenState_1 = require("../../../city-happiness/lib/calculateCitizenState");
const moods_1 = require("../../../city-happiness/lib/moods");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Advances_1 = require("../../../science/Advances");
const Score_1 = require("@civ-clone/core-score/Rules/Score");
const TurnEnd_1 = require("@civ-clone/core-player/Rules/TurnEnd");
const ScoreHistory_1 = require("../../ScoreHistory");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const level_1 = require("../../../difficulty/level");
const scoring_1 = require("../../../game-end/lib/scoring");
/** The land `player`'s cities hold: what their borders take in, or in a game with none, what they can work. */
const landHeld = (player, { cities }) => new Set(cities
    .getByPlayer(player)
    .flatMap((city) => {
    var _a;
    return [
        ...((_a = (0, TileOwner_1.heldBy)(city)) !== null && _a !== void 0 ? _a : city.tiles().entries()),
    ];
})
    .filter((tile) => tile.isLand())).size;
exports.landHeld = landHeld;
/** What `player` would score for this turn alone: a point for each tile of land and each citizen, two for a happy one and
 *  none for an unhappy one, and one for each Future Technology, all times the level. */
const turnScore = (player, game) => {
    const level = (0, level_1.levelOf)(game.difficulty) + 1;
    return {
        land: (0, exports.landHeld)(player, game) * level,
        citizens: game.cities.getByPlayer(player).reduce((total, city) => {
            const [unhappy, , happy] = (0, calculateCitizenState_1.citizenSummary)((0, moods_1.default)(city, city.yields(), game));
            return total + game.cityGrowth.getByCity(city).size() + happy - unhappy;
        }, 0) * level,
        'future-technology': game.playerResearch
            .filter((research) => research.player() === player)
            .flatMap((research) => research.complete())
            .filter((advance) => advance instanceof Advances_1.FutureTechnology).length *
            level,
    };
};
exports.turnScore = turnScore;
/** A civilization's score: the average of its turns' so far. Winning adds more the sooner it comes. */
const getRules = (game) => {
    const average = (term) => new Score_1.default(`civ3-score:player/score/${term}`, new Effect_1.default((player) => {
        var _a, _b;
        return ({
            term,
            value: (_b = (_a = game.extension(ScoreHistory_1.scoreHistories).getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.average(term)) !== null && _b !== void 0 ? _b : (0, exports.turnScore)(player, game)[term],
        });
    }));
    return [
        new TurnEnd_1.default('civ3-score:player/turn-end/score', new Effect_1.default((player) => game
            .extension(ScoreHistory_1.scoreHistories)
            .forPlayer(player)
            .record((0, exports.turnScore)(player, game)))),
        average('land'),
        average('citizens'),
        average('future-technology'),
        new Score_1.default('civ3-score:player/score/victory', new Effect_1.default((player) => {
            const result = game.gameResult.get();
            return {
                term: 'victory',
                value: result !== null && result.winner() === player
                    ? (0, scoring_1.victoryBonus)(game.year.value(result.turn()), (0, level_1.levelOf)(game.difficulty))
                    : 0,
            };
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=score.js.map