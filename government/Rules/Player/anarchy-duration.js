"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.cityTurns = exports.CITY_TURNS = exports.CHANCE_TURNS = exports.LEAST_TURNS = void 0;
const AnarchyDuration_1 = require("../AnarchyDuration");
const Governments_1 = require("../../Governments");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const hasCivilizationTrait_1 = require("../../../civilization/lib/hasCivilizationTrait");
const worldSize_1 = require("../../../world/lib/worldSize");
/** The turns of Anarchy every revolution brings, and all of them for a Religious civilization. */
exports.LEAST_TURNS = 2;
/** The most turns chance adds to them, from 1, and the most that having many cities does. */
exports.CHANCE_TURNS = 4, exports.CITY_TURNS = 3;
/** The turns that `cities` cities add, where `optimal` are as many as a civilization of this world keeps in order. */
const cityTurns = (cities, optimal) => Math.min(exports.CITY_TURNS, Math.floor((exports.CITY_TURNS * cities) / optimal));
exports.cityTurns = cityTurns;
/** How long the Anarchy after a revolution lasts, whatever brought the revolution about. */
const getRules = ({ cities, rng, }) => [
    new AnarchyDuration_1.default('civ3-government:player/anarchy-duration', new Effect_1.default((player) => {
        var _a, _b;
        if ((0, hasCivilizationTrait_1.hasCivilizationTrait)(player, 'religious')) {
            return exports.LEAST_TURNS;
        }
        const own = cities
            .getByPlayer(player)
            .filter((city) => !city.destroyed());
        return (exports.LEAST_TURNS +
            1 +
            Math.floor(rng() * exports.CHANCE_TURNS) +
            (0, exports.cityTurns)(own.length, (0, worldSize_1.default)((_b = (_a = own[0]) === null || _a === void 0 ? void 0 : _a.tile().map()) !== null && _b !== void 0 ? _b : null).optimalCities));
    }), new Description_1.default({
        type: 'anarchy_follows',
        subject: Governments_1.Anarchy,
        cause: 'chosen',
        min: exports.LEAST_TURNS,
        max: exports.LEAST_TURNS + exports.CHANCE_TURNS + exports.CITY_TURNS,
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=anarchy-duration.js.map