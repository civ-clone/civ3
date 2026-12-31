"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const AgeOfScience_1 = require("../../AgeOfScience");
/** Each turn an age of science is a turn nearer its end. */
const getRules = (game) => [
    new TurnStart_1.default('civ3-leaders:player/turn-start/age-of-science', new Effect_1.default((player) => {
        const ages = game.extension(AgeOfScience_1.agesOfScience), age = ages.getByPlayer(player);
        age === null || age === void 0 ? void 0 : age.pass();
        if (age !== null && age.turnsLeft() <= 0) {
            ages.unregister(age);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map