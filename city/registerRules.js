"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const build_once_1 = require("./Rules/City/build-once");
const borders_1 = require("../culture/lib/borders");
const cost_1 = require("./Rules/City/cost");
const growth_cost_1 = require("./Rules/City/growth-cost");
const plunder_1 = require("./Rules/City/plunder");
const specialist_available_1 = require("./Rules/City/specialist-available");
const yield_1 = require("./Rules/City/yield");
const centre_1 = require("./Rules/Tile/centre");
const built_1 = require("./Rules/TileImprovement/built");
const core_game_1 = require("@civ-clone/core-game");
const Specialists_1 = require("./Specialists");
const registerAvailableSpecialists_1 = require("./registerAvailableSpecialists");
const Available_1 = require("@civ-clone/core-tile-improvement/Rules/Available");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Structure_1 = require("../structures/Structure");
const isHuman_1 = require("../difficulty/isHuman");
const removeTradeRoutes_1 = require("@civ-clone/base-city-trade-route/lib/removeTradeRoutes");
const cityRules_1 = require("@civ-clone/base-city-lifecycle/lib/cityRules");
const TileImprovements_1 = require("../world/TileImprovements");
const TileImprovements_2 = require("../world/TileImprovements");
const TileImprovements_3 = require("../world/TileImprovements");
const TileImprovements_4 = require("../world/TileImprovements");
const TileImprovements_5 = require("../world/TileImprovements");
const Yields_1 = require("./Yields");
const Yields_2 = require("./Yields");
const buildings_1 = require("../city-improvement/lib/buildings");
const growthLimit_1 = require("../city-improvement/lib/growthLimit");
const autoBuild_1 = require("@civ-clone/base-city-auto-build/lib/autoBuild");
const inTheWay_1 = require("./lib/inTheWay");
const revolt_1 = require("../unit/lib/revolt");
const register = (game) => {
    const shared = (0, cityRules_1.cityRules)('civ3-city', game, {
        // Improvements and Wonders (which are improvements too), never units or anything else a city can build, such as
        //  spaceship parts.
        autoBuildable: autoBuild_1.improvementsOnly,
        isHuman: (player) => (0, isHuman_1.default)(player, game.clients),
        clearedByCity: (improvement) => improvement instanceof TileImprovements_1.Barricade ||
            improvement instanceof Structure_1.default ||
            improvement instanceof TileImprovements_2.Fortress ||
            improvement instanceof TileImprovements_4.Mine,
        clearedWithCity: (improvement) => improvement instanceof TileImprovements_3.Irrigation,
        givenToTile: [
            [
                TileImprovements_3.Irrigation,
                (city) => game.rules
                    .get(Available_1.default)
                    .some((rule) => rule.validate(city.tile(), TileImprovements_3.Irrigation, city.player())),
            ],
            // ...and it has a Road whatever its terrain.
            [TileImprovements_5.Road],
        ],
        inTheWay: (unit, player) => (0, inTheWay_1.isInTheWay)(unit, player, game.interactions, game.rules),
        // A captured city loses a citizen, unless it went over of its own accord. One with a single citizen keeps them if it
        //  has any culture, or is its captor's own again, and is destroyed if not.
        shrinksWhenCaptured: (city, captor, cause) => !(0, revolt_1.isRevolt)(cause),
        outlastsCapture: (city, captor) => city.originalPlayer() === captor || (0, borders_1.hasCulture)(city, game),
        // A Granary keeps half of what the city had to store.
        keptOnGrowth: (cityGrowth) => {
            const granary = (0, buildings_1.activeBuildings)(cityGrowth.city(), game).find(({ entry }) => entry.growthStore !== undefined);
            return granary === undefined
                ? null
                : [
                    Math.floor((cityGrowth.cost().value() * granary.entry.growthStore) / 100),
                    granary.source.constructor.name,
                ];
        },
        cannotGrow: (cityGrowth) => (0, growthLimit_1.growthLimit)(cityGrowth, game) !== null,
        // Longevity's second citizen, if there's room for one.
        growsAgain: (cityGrowth) => (0, buildings_1.activeBuildings)(cityGrowth.city(), game).some(({ entry }) => entry.growsByTwo),
        UnitSupportFood: Yields_1.UnitSupportFood,
        produce: (0, cityRules_1.produceWithSupport)(Yields_2.UnitSupportProduction, game),
    });
    (0, registerAvailableSpecialists_1.default)(game.availableSpecialists);
    game.classes.register(Specialists_1.CivilEngineer, Specialists_1.Policeman);
    game.rules.register(...(0, build_once_1.default)(), ...(0, plunder_1.default)({
        cityGrowthRegistry: game.cityGrowth,
        cityRegistry: game.cities,
        engine: game.engine,
        playerTreasuryRegistry: game.playerTreasuries,
    }), ...shared.buildingCancelled, ...shared.buildingComplete, ...shared.buildingHeld, ...shared.canBeWorked, ...shared.captured, ...(0, cost_1.default)(game), ...shared.created, ...shared.lost, ...shared.destroyed, new Destroyed_1.default('civ3-city:city/destroyed/remove-trade-routes', new Effect_1.default((city) => (0, removeTradeRoutes_1.default)(city, game.tradeRoutes))), ...shared.foodExhausted, ...shared.foodStorage, ...shared.grow, ...(0, growth_cost_1.default)(game.difficulty, game.clients), ...shared.renamed, ...shared.processYield, ...shared.shrink, ...(0, specialist_available_1.default)(game), ...shared.tiles, ...shared.tileReassigned, ...shared.tileReleased, ...shared.tileWorked, ...(0, yield_1.default)(game), ...(0, centre_1.default)(game), ...shared.playerAction, ...shared.turnStart, ...shared.unitMoved, ...shared.unitUnsupported, ...(0, built_1.default)(game.cities, game.rules, game.tileImprovements));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map