"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.DEMOCRACY_FALLS_AFTER = exports.RIOT_ODDS = void 0;
const cityStatus_1 = require("../../lib/cityStatus");
const revolution_1 = require("../../../government/lib/revolution");
const CelebrateLeader_1 = require("@civ-clone/core-city-happiness/Rules/CelebrateLeader");
const CivilDisorder_1 = require("@civ-clone/core-city-happiness/Rules/CivilDisorder");
const Governments_1 = require("../../../government/Governments");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const CityImprovements_1 = require("../../../city-improvement/CityImprovements");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const SmallWonders_1 = require("../../../wonder/SmallWonders");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const cityStatus_2 = require("@civ-clone/base-city-happiness-status/lib/cityStatus");
/** How often, in each turn of disorder, a building is destroyed. */
exports.RIOT_ODDS = 1 / 5;
/**
 * How many turns running one city's disorder lasts before it brings a Democracy down. The original says only that it
 *  does if it lasts, so the number is ours.
 */
exports.DEMOCRACY_FALLS_AFTER = 3;
const getRules = (game) => {
    const { cities, engine, pendingEffects, playerGovernments, rng, rules, turn, } = game;
    (0, cityStatus_1.registerHandlers)(pendingEffects, engine);
    const riot = (city) => {
        var _a;
        if (rng() >= exports.RIOT_ODDS) {
            return;
        }
        const buildings = game.cityImprovements
            .getByCity(city)
            .filter((building) => !(building instanceof CityImprovements_1.Palace) &&
            !(building instanceof Wonder_1.default) &&
            !(building instanceof SmallWonders_1.SmallWonder));
        (_a = buildings[Math.floor(rng() * buildings.length)]) === null || _a === void 0 ? void 0 : _a.destroy();
    }, overthrow = (player, city) => {
        const playerGovernment = playerGovernments.getByPlayer(player);
        if (!playerGovernment.is(Governments_1.Democracy) ||
            (0, revolution_1.pendingRevolution)(playerGovernment, pendingEffects) !== null) {
            return;
        }
        (0, revolution_1.revolution)(playerGovernment, pendingEffects, rules, turn, 'civil-disorder');
        engine.emit('player:government:collapsed', player, city);
    };
    return [
        new TurnStart_1.default('civ3-city-happiness:player/turn-start/city-status', new Priorities_1.Low(), new Effect_1.default((player) => cities.getByPlayer(player).forEach((city) => {
            // Both rules read the same yields, and working them out isn't cheap.
            const yields = city.yields(), inDisorder = rules
                .process(CivilDisorder_1.default, city, yields)
                .some((result) => result), celebrates = !inDisorder &&
                rules
                    .process(CelebrateLeader_1.default, city, yields)
                    .some((result) => result), disorder = (0, cityStatus_1.civilDisorder)(city, pendingEffects);
            if (inDisorder) {
                engine.emit('city:civil-disorder', city);
                riot(city);
                if (disorder !== null) {
                    (0, cityStatus_1.countDisorder)(disorder);
                }
                if ((0, cityStatus_1.disorderTurns)(disorder) >= exports.DEMOCRACY_FALLS_AFTER) {
                    overthrow(player, city);
                }
            }
            (0, cityStatus_2.updateCityStatus)(cityStatus_1.CIVIL_DISORDER, city, inDisorder, disorder, pendingEffects);
            (0, cityStatus_2.updateCityStatus)(cityStatus_1.LEADER_CELEBRATION, city, celebrates, (0, cityStatus_1.leaderCelebration)(city, pendingEffects), pendingEffects, () => engine.emit('city:leader-celebration', city));
        }))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map