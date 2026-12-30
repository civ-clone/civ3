"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.MELTDOWN_PRIORITY = void 0;
const meltdown_1 = require("../../lib/meltdown");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const RuleIds_1 = require("../../RuleIds");
const CityImprovements_1 = require("../../CityImprovements");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const ProcessYield_1 = require("@civ-clone/core-city/Rules/ProcessYield");
const Yields_1 = require("../../Yields");
const civilDisorder_1 = require("@civ-clone/base-city-happiness/lib/civilDisorder");
/** After every other rule for the turn's shields, the pollution's among them. */
exports.MELTDOWN_PRIORITY = 3500;
/** A Nuclear Plant in a city in disorder may melt down. */
const getRules = (game) => [
    new ProcessYield_1.default(RuleIds_1.MELTDOWN_RULE, new Priority_1.default(exports.MELTDOWN_PRIORITY), 
    // Once a turn: the consolidated shields are processed once per city.
    new Criterion_1.default((cityYield) => cityYield instanceof Yields_1.Production), new Criterion_1.default((cityYield, city) => game.cityImprovements
        .getByCity(city)
        .some((building) => building instanceof CityImprovements_1.NuclearPlant)), 
    // The disorder is judged here and not in a `Criterion`, as every rule's criteria are checked before any effect.
    new Effect_1.default((cityYield, city, cityYields) => {
        if ((0, civilDisorder_1.inCivilDisorder)(city, cityYields, game.rules) &&
            game.rng() < meltdown_1.MELTDOWN_ODDS) {
            (0, meltdown_1.meltdown)(city, {
                cityGrowthRegistry: game.cityGrowth,
                cityImprovementRegistry: game.cityImprovements,
                cityRegistry: game.cities,
                engine: game.engine,
                randomNumberGenerator: game.rng,
                ruleRegistry: game.rules,
                tileImprovementRegistry: game.tileImprovements,
            });
        }
    }), new Description_1.default({ type: 'meltdown', subject: CityImprovements_1.NuclearPlant })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=meltdown.js.map