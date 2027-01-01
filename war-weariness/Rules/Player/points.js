"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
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
const Colony_1 = require("../../../colonies/Colony");
const Pillaged_1 = require("@civ-clone/core-tile-improvement/Rules/Pillaged");
const Struck_1 = require("../../../bombard/Rules/Struck");
const Structure_1 = require("../../../structures/Structure");
const Taken_1 = require("../../../unit/Rules/Unit/Taken");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const enemies_1 = require("../../../bombard/lib/enemies");
const nationality_1 = require("../../../unit/lib/nationality");
const strike_1 = require("../../../bombard/lib/strike");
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
    /** Whose `improvement` is, where it stood. */
    const ownerOf = (tile, improvement) => improvement instanceof Structure_1.default || improvement instanceof Colony_1.default
        ? improvement.player()
        : (0, TileOwner_1.holderOf)(tile);
    return [
        // By somebody standing there: what is shot from afar is counted below.
        new Pillaged_1.default('civ3-war-weariness:tile-improvement/pillaged/points', new Priorities_1.High(), new Criterion_1.default((tile, improvement) => !(0, strike_1.wasShotAt)(improvement)), new Effect_1.default((tile, improvement) => {
            const owner = ownerOf(tile, improvement), by = game.units
                .getByTile(tile)
                .find((unit) => !unit.destroyed() &&
                owner !== null &&
                (0, enemies_1.default)(unit.player(), owner, game));
            if (owner !== null && by !== undefined) {
                count(owner, by.player(), points_1.POINTS.helpless);
            }
        })),
        new Struck_1.default('civ3-war-weariness:unit/struck/points', new Effect_1.default((by, struck) => 
        // Each unit once, however many shots hit it.
        [
            ...new Map(struck.map((target) => [
                target.kind === 'unit' ? target.unit : target,
                target,
            ])).values(),
        ].forEach((target) => {
            if (target.kind === 'improvement') {
                const owner = ownerOf(target.improvement.tile(), target.improvement);
                if (owner !== null) {
                    count(owner, by.player(), points_1.POINTS.helpless);
                }
            }
            if (target.kind === 'unit' &&
                !target.unit.destroyed() &&
                target.unit.hitPoints()[0] === 1) {
                count(target.unit.player(), by.player(), points_1.POINTS.helpless);
            }
        }))),
        new DeclaredWar_1.default('civ3-war-weariness:player/declared-war/rallied', new Effect_1.default((by, against) => count(against, by, points_1.POINTS.attacked))),
        new Defeated_1.default('civ3-war-weariness:unit/defeated/points', new Priorities_1.High(), new Criterion_1.default((loser, winner) => winner instanceof Unit_1.default &&
            !(0, nationality_1.hidesNationality)(loser) &&
            !(0, nationality_1.hidesNationality)(winner)), new Effect_1.default((loser, winner, action) => {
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
        new Taken_1.default('civ3-war-weariness:unit/taken/points', new Effect_1.default((unit, by) => count(unit.player(), by.player(), points_1.POINTS.helpless))),
        new Captured_1.default('civ3-war-weariness:city/captured/points', new Priorities_1.High(), new Criterion_1.default((city, player, loser, cause) => !(0, Revolt_1.isRevolt)(cause)), new Effect_1.default((city, player, loser) => count(loser, player, game.cityGrowth.getByCity(city).size() > 1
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