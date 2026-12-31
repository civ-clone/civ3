"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const PlayerActions_1 = require("../../PlayerActions");
const raze_1 = require("../../lib/raze");
const Action_1 = require("@civ-clone/core-player/Rules/Action");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const draft_1 = require("../../lib/draft");
const hurry_1 = require("../../lib/hurry");
/** The cities that can hurry with citizens now, those that can draft one, and those that can be left or razed. */
const getRules = (game) => [
    new Action_1.default('civ3-city-orders:player/action/citizens', 
    // After what has to be done, which is asked for again and again, and is much less work to find.
    new Priorities_1.Low(), new Effect_1.default((player) => game.cities.getByPlayer(player).flatMap((city) => {
        const citizens = (0, hurry_1.citizensToHurry)(city, game), unit = (0, draft_1.canDraft)(city, game);
        return [
            ...(citizens === null
                ? []
                : [new PlayerActions_1.HurryWithCitizens(player, city, citizens)]),
            ...(unit === null ? [] : [new PlayerActions_1.DraftCitizen(player, city, unit)]),
            ...((0, raze_1.canRaze)(city, game) ? [new PlayerActions_1.RazeCity(player, city)] : []),
            ...((0, raze_1.canAbandon)(city, game) ? [new PlayerActions_1.AbandonCity(player, city)] : []),
        ];
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map