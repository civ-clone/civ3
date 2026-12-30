"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.landHeld = void 0;
const calculateCitizenState_1 = require("../../../city-happiness/lib/calculateCitizenState");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Advances_1 = require("../../../science/Advances");
const Score_1 = require("@civ-clone/core-score/Rules/Score");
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
/**
 * A civilization's score: a point for each tile of land and each citizen, two for a happy one and none for an unhappy
 *  one, and one for each Future Technology, all times the level. Winning adds more the sooner it comes.
 */
const getRules = (game) => {
    const byLevel = (term, count) => new Score_1.default(`civ3-score:player/score/${term}`, new Effect_1.default((player) => ({
        term,
        value: count(player) * ((0, level_1.levelOf)(game.difficulty) + 1),
    })));
    return [
        byLevel('land', (player) => (0, exports.landHeld)(player, game)),
        byLevel('citizens', (player) => game.cities.getByPlayer(player).reduce((total, city) => {
            const growth = game.cityGrowth.getByCity(city), [unhappy, , happy] = (0, calculateCitizenState_1.citizenSummary)((0, calculateCitizenState_1.calculateCitizenState)(growth, city.yields(), game.specialists));
            return total + growth.size() + happy - unhappy;
        }, 0)),
        byLevel('future-technology', (player) => game.playerResearch
            .filter((research) => research.player() === player)
            .flatMap((research) => research.complete())
            .filter((advance) => advance instanceof Advances_1.FutureTechnology).length),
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