"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.withdrawOnPeace = exports.unitsToWithdraw = void 0;
const civ1Distance_1 = require("../../world/lib/civ1Distance");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isHuman_1 = require("../../difficulty/isHuman");
const level_1 = require("../../difficulty/level");
// How near a city a computer player's unit is withdrawn from: the squares the city can work.
const WITHDRAWN_WITHIN = 2;
const unitsToWithdraw = (dependencies, person, computer) => {
    const cities = dependencies.cityRegistry
        .entries()
        .filter((city) => !city.destroyed());
    return dependencies.unitRegistry
        .getByPlayer(computer)
        .filter((unit) => {
        if (unit.destroyed()) {
            return false;
        }
        const holder = (0, TileOwner_1.holderOf)(unit.tile());
        if (holder !== null) {
            return holder === person;
        }
        let nearest = null, least = Infinity;
        cities.forEach((city) => {
            const distance = (0, civ1Distance_1.civ1Distance)(unit.tile(), city.tile());
            if (distance < least) {
                [nearest, least] = [city, distance];
            }
        });
        return (nearest !== null &&
            nearest.player() === person &&
            least <= WITHDRAWN_WITHIN);
    });
};
exports.unitsToWithdraw = unitsToWithdraw;
const withdrawOnPeace = (dependencies, player, other) => {
    if ((0, level_1.levelOf)(dependencies.gameDifficultyRegistry) !== 0) {
        return;
    }
    const [playerIsHuman, otherIsHuman] = [player, other].map((each) => (0, isHuman_1.default)(each, dependencies.clientRegistry));
    if (playerIsHuman === otherIsHuman) {
        return;
    }
    const [person, computer] = playerIsHuman ? [player, other] : [other, player];
    // All of them are found before any is removed: a ship's cargo goes down with it, and is on the list already.
    (0, exports.unitsToWithdraw)(dependencies, person, computer).forEach((unit) => {
        if (!unit.destroyed()) {
            unit.destroy();
        }
    });
};
exports.withdrawOnPeace = withdrawOnPeace;
exports.default = exports.withdrawOnPeace;
//# sourceMappingURL=withdraw.js.map