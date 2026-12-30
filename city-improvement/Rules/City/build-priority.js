"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.warPriority = exports.everyday = exports.needs = void 0;
const CityImprovements_1 = require("../../CityImprovements");
const Yields_1 = require("../../../city/Yields");
const buildPriority_1 = require("@civ-clone/base-city-improvement-rules/lib/buildPriority");
const size_1 = require("../../../city/lib/size");
const cost_1 = require("./cost");
const nearing = (limit) => ({ food, size }) => size >= limit - 1 ? 4 + size - limit + (food >= 4 ? 2 : 0) : 0;
/**
 * How much a city wants each building, before what it costs to keep, from 0 (not at all): rules of thumb, not the
 *  original's, whose computer players choose by weights of their own.
 */
exports.needs = [
    // Culture holds a border, so a Temple comes early whatever the citizens think.
    [
        CityImprovements_1.Temple,
        ({ size, unhappy }) => unhappy > 0 ? 2 + unhappy * 2 : size >= 2 ? 1.5 : 1,
    ],
    [CityImprovements_1.Granary, ({ food, size }) => (size <= size_1.TOWN && food >= 2 ? 1.5 : 0)],
    [CityImprovements_1.Library, ({ research }) => 0.6 + research * 0.5],
    [CityImprovements_1.Aqueduct, nearing(size_1.TOWN)],
    [CityImprovements_1.Hospital, nearing(size_1.CITY)],
    [CityImprovements_1.Marketplace, ({ gold, luxuries }) => (gold + luxuries) * 0.5],
    [CityImprovements_1.Colosseum, ({ unhappy }) => Math.max(0, unhappy - 1) * 2],
    [CityImprovements_1.Cathedral, ({ unhappy }) => 0.3 + Math.max(0, unhappy - 1) * 2],
    [CityImprovements_1.University, ({ research }) => 0.3 + research * 0.4],
    [CityImprovements_1.Bank, ({ gold }) => gold * 0.3],
    [CityImprovements_1.ResearchLab, ({ research }) => research * 0.25],
    [CityImprovements_1.StockExchange, ({ gold }) => gold * 0.2],
    [CityImprovements_1.Courthouse, ({ corruption }) => (corruption >= 3 ? corruption * 0.5 : 0)],
    [
        CityImprovements_1.PoliceStation,
        ({ corruption }) => (corruption >= 6 ? corruption * 0.25 : 0),
    ],
    [CityImprovements_1.Harbour, ({ food, size }) => (food <= 2 && size >= 3 ? 2.5 : 1)],
    [CityImprovements_1.CommercialDock, ({ size }) => (size > size_1.TOWN ? 0.8 : 0)],
    [CityImprovements_1.OffshorePlatform, ({ size }) => (size > size_1.TOWN ? 0.5 : 0)],
    [CityImprovements_1.Airport, ({ size }) => (size > size_1.CITY ? 0.2 : 0)],
    [CityImprovements_1.Factory, ({ production }) => (production >= 8 ? production * 0.25 : 0)],
];
exports.everyday = 0.1;
exports.warPriority = 100;
const getRules = (game) => (0, buildPriority_1.buildPriorityRules)('civ3-city-improvement', {
    needs: exports.needs,
    everydayImprovements: [
        CityImprovements_1.Bank,
        CityImprovements_1.Courthouse,
        CityImprovements_1.Granary,
        CityImprovements_1.Marketplace,
        CityImprovements_1.University,
    ],
    everyday: exports.everyday,
    withFactory: [
        [CityImprovements_1.ManufacturingPlant, 0.2],
        [CityImprovements_1.HydroPlant, 0.2],
        [CityImprovements_1.CoalPlant, 0.15],
        [CityImprovements_1.NuclearPlant, 0.15],
        [CityImprovements_1.SolarPlant, 0.15],
    ],
    factories: [CityImprovements_1.Factory],
    forWar: [CityImprovements_1.Barracks, CityImprovements_1.CityWalls],
    warPriority: exports.warPriority,
}, { Corruption: Yields_1.Corruption, Food: Yields_1.Food, Gold: Yields_1.Gold, Luxuries: Yields_1.Luxuries, Production: Yields_1.Production, Research: Yields_1.Research, Unhappiness: Yields_1.Unhappiness }, (Building, player) => (0, cost_1.upkeep)(Building, player, game), {
    cityGrowthRegistry: game.cityGrowth,
    cityImprovementRegistry: game.cityImprovements,
    interactionRegistry: game.interactions,
    cityRegistry: game.cities,
    unitRegistry: game.units,
});
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build-priority.js.map