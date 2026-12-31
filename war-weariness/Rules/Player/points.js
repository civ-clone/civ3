"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const revolt_1 = require("../../../unit/lib/revolt");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const DeclaredWar_1 = require("@civ-clone/base-diplomacy/Rules/DeclaredWar");
const Defeated_1 = require("@civ-clone/core-unit/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const points_1 = require("../../lib/points");
const Defeated_2 = require("@civ-clone/core-player/Rules/Defeated");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const veteranPromotionRules_1 = require("@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules");
const isHuman_1 = require("../../../difficulty/isHuman");
const WarWeariness_1 = require("../../WarWeariness");
/** What happens in a war, counted. Only a person's people grow weary of one, and never of the barbarians. */
const getRules = (game) => {
    const count = (player, rival, points) => {
        if (player !== rival &&
            !(0, isBarbarian_1.default)(rival) &&
            (0, isHuman_1.default)(player, game.clients)) {
            game.extension(WarWeariness_1.warWeariness).between(player, rival).add(points);
        }
    };
    return [
        new DeclaredWar_1.default('civ3-war-weariness:player/declared-war/rallied', new Effect_1.default((by, against) => count(against, by, points_1.POINTS.attacked))),
        new Defeated_1.default('civ3-war-weariness:unit/defeated/points', new Priorities_1.High(), new Criterion_1.default((loser, winner) => winner instanceof Unit_1.default), new Effect_1.default((loser, winner, action) => {
            const [losing, winning] = [loser.player(), winner.player()];
            if (!(0, veteranPromotionRules_1.isBattle)(loser, winner, action)) {
                count(losing, winning, points_1.POINTS.helpless);
            }
            else if (action.unit() === winner) {
                count(losing, winning, points_1.POINTS.defended);
            }
            else {
                count(losing, winning, points_1.POINTS.attackFailed);
                count(winning, losing, points_1.POINTS.defended);
            }
        })),
        new Captured_1.default('civ3-war-weariness:city/captured/points', new Priorities_1.High(), new Criterion_1.default((city, player, loser, cause) => !(0, revolt_1.isRevolt)(cause)), new Effect_1.default((city, player, loser) => count(loser, player, game.cityGrowth.getByCity(city).size() > 1
            ? points_1.POINTS.cityLost
            : points_1.POINTS.townLost))),
        new Defeated_2.default('civ3-war-weariness:player/defeated/forgotten', new Effect_1.default((player) => {
            const wars = game.extension(WarWeariness_1.warWeariness);
            wars.unregister(...wars
                .entries()
                .filter((war) => war.player() === player || war.rival() === player));
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=points.js.map