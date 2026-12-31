"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../Yields");
const Cost_1 = require("@civ-clone/core-city/Rules/Cost");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const buildings_1 = require("../../../city-improvement/lib/buildings");
const content_1 = require("../../lib/content");
const governmentOf_1 = require("../../../government/lib/governmentOf");
const luxuries_1 = require("../../lib/luxuries");
const martialLaw_1 = require("@civ-clone/base-government-martial-law/lib/martialLaw");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const isUnhappy = new Criterion_1.default((city, yields) => (0, reduceYields_1.reduceYield)(yields, Yields_1.Unhappiness) > 0);
const getRules = (game) => [
    // Each commerce spent on luxuries, and each Entertainer, is a happy face.
    new Cost_1.default('civ3-city-happiness:city/cost/luxury-spending', new High_1.default(), new Effect_1.default((city, yields) => new Yields_1.LuxuryHappiness((0, reduceYields_1.reduceYield)(yields, Yields_1.Luxuries), Yields_1.Luxuries.name))),
    new Cost_1.default('civ3-city-happiness:city/cost/luxuries', new High_1.default(), new Effect_1.default((city) => (0, luxuries_1.default)(city, game).map(([Resource, faces]) => new Yields_1.LuxuryHappiness(faces, Resource.name))), new Description_1.default(...buildings_1.allBuildings
        .filter(({ luxuryTrade }) => luxuryTrade)
        .map(({ building }) => ({ type: 'luxury_trade', subject: building })))),
    // What a building has over, once nobody is unhappy, is lost.
    new Cost_1.default('civ3-city-happiness:city/cost/buildings', new Priorities_1.Low(), isUnhappy, new Effect_1.default((city, yields) => {
        let left = (0, reduceYields_1.reduceYield)(yields, Yields_1.Unhappiness);
        return (0, content_1.default)(city, game).flatMap(([source, citizens]) => {
            const calmed = Math.min(citizens, left);
            left -= calmed;
            return calmed > 0 ? [new Yields_1.CityImprovementContent(calmed, source)] : [];
        });
    }), new Description_1.default(...buildings_1.allBuildings
        .filter(({ content = 0 }) => content > 0)
        .map(({ building, content }) => ({
        type: 'content',
        subject: building,
        value: content,
    })), ...buildings_1.allBuildings
        .filter(({ contentElsewhere = 0 }) => contentElsewhere > 0)
        .map(({ building, contentElsewhere, continentOnly }) => ({
        type: 'content',
        subject: building,
        value: contentElsewhere,
        scope: continentOnly ? 'continent' : 'player',
    })))),
    // The military police, for whoever the buildings leave unhappy: units that can attack, as many as the government has.
    new Cost_1.default('civ3-city-happiness:city/cost/military-police', new Priority_1.default(3500), new Criterion_1.default((city) => (0, governmentOf_1.default)(city.player(), game).militaryPolice > 0), isUnhappy, new Effect_1.default((city, yields) => (0, martialLaw_1.martialLaw)(city, (0, reduceYields_1.reduceYield)(yields, Yields_1.Unhappiness), {
        maximumUnits: (0, governmentOf_1.default)(city.player(), game).militaryPolice,
        perUnit: 1,
    }, undefined, game.units))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=cost.js.map