"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Types_1 = require("../../../unit/Types");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const draft_1 = require("../../../city-orders/lib/draft");
const hurry_1 = require("../../../city-orders/lib/hurry");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const buy_1 = require("@civ-clone/base-treasury/lib/buy");
const sight_1 = require("../../../bombard/lib/sight");
const enemies_1 = require("../../../bombard/lib/enemies");
const isHuman_1 = require("../../../difficulty/isHuman");
const unitTable_1 = require("../../../unit/unitTable");
/** How near an enemy is to be a threat to a city, and how many defenders are enough. */
const NEAR = 2;
const ENOUGH = 2;
/**
 * A computer player whose city has an enemy at its gates, and too few to hold it, drafts somebody, or spends people to
 *  finish the unit it is building.
 */
const getRules = (game) => [
    new TurnStart_1.default('civ3-computer-player:player/turn-start/emergency', new Priorities_1.Low(), new Criterion_1.default((player) => !(0, isBarbarian_1.default)(player) && !(0, isHuman_1.default)(player, game.clients)), new Effect_1.default((player) => game.cities.getByPlayer(player).forEach((city) => {
        const defenders = game.units
            .getByTile(city.tile())
            .filter((unit) => {
            var _a, _b;
            return unit.player() === player &&
                unit instanceof Types_1.Land &&
                ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.defence) !== null && _b !== void 0 ? _b : 0) > 0;
        });
        if (defenders.length >= ENOUGH) {
            return;
        }
        const threats = city
            .tile()
            .getSurroundingArea(NEAR)
            .entries()
            .map((tile) => ({
            tile,
            attackers: game.units
                .getByTile(tile)
                .filter((unit) => {
                var _a, _b;
                return unit instanceof Types_1.Land &&
                    ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.attack) !== null && _b !== void 0 ? _b : 0) > 0 &&
                    (0, enemies_1.default)(player, unit.player(), game);
            }).length,
        }))
            .filter(({ attackers, tile }) => attackers > 0 && (0, sight_1.canSee)(player, tile, game))
            .reduce((total, { attackers }) => total + attackers, 0);
        if (threats <= defenders.length || (0, draft_1.default)(city, game) !== null) {
            return;
        }
        const cityBuild = game.cityBuilds.getByCity(city);
        if ((0, buy_1.isBuying)(cityBuild, Unit_1.default)) {
            (0, hurry_1.default)(city, game);
        }
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=emergency.js.map