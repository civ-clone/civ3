"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const pollution_1 = require("../../lib/pollution");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const RuleIds_1 = require("../../RuleIds");
const TileImprovements_1 = require("../../../world/TileImprovements");
const ProcessYield_1 = require("@civ-clone/core-city/Rules/ProcessYield");
const Yields_1 = require("../../Yields");
const pollute_1 = require("@civ-clone/base-city-pollution/lib/pollute");
/** The shared roll doubles the points, so this makes each a chance in a hundred. */
const ROLL_RANGE = 200;
const getRules = (game) => [
    new ProcessYield_1.default(RuleIds_1.POLLUTION_RULE, 
    // Once a turn: the consolidated shields are processed once per city.
    new Criterion_1.default((cityYield) => cityYield instanceof Yields_1.Production), new Effect_1.default((cityYield, city) => (0, pollute_1.pollute)(city, (0, pollution_1.pollution)(city, game), { Pollution: TileImprovements_1.Pollution, rollRange: () => ROLL_RANGE }, {
        cityRegistry: game.cities,
        tileImprovementRegistry: game.tileImprovements,
        ruleRegistry: game.rules,
        engine: game.engine,
        randomNumberGenerator: game.rng,
    })), new Description_1.default(...(0, pollution_1.pollutionDescriptions)())),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=pollution.js.map