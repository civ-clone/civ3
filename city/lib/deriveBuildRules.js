"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deriveBuildRules = exports.cityHas = void 0;
const deriveBuildRules_1 = require("@civ-clone/base-city-lifecycle/lib/deriveBuildRules");
const network_1 = require("../../resources/lib/network");
/** `base-city-lifecycle`'s `cityHas`, with the resources a city is joined to by this game's trade network. */
const cityHas = (game) => {
    const network = (0, network_1.default)(game);
    return (0, deriveBuildRules_1.cityHas)(game, (city, Resource) => network.sources(city, Resource) > 0);
};
exports.cityHas = cityHas;
/** The rule each thing a unit, building or Wonder requires is played by. */
const deriveBuildRules = (game) => (0, deriveBuildRules_1.deriveBuildRules)((0, exports.cityHas)(game));
exports.deriveBuildRules = deriveBuildRules;
exports.default = exports.deriveBuildRules;
//# sourceMappingURL=deriveBuildRules.js.map