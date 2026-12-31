"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.villages = void 0;
const Outcomes_1 = require("../../Outcomes");
const villageTable_1 = require("../../villageTable");
const outcomes_1 = require("@civ-clone/base-goody-hut/lib/outcomes");
const Action_1 = require("@civ-clone/core-goody-hut/Rules/Action");
const CanFoundCity_1 = require("@civ-clone/core-city/Rules/CanFoundCity");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Units_1 = require("../../../unit/Units");
const victory_1 = require("../../../game-end/lib/victory");
const era_1 = require("../../../science/lib/era");
const hasCivilizationTrait_1 = require("../../../civilization/lib/hasCivilizationTrait");
const opensVillages_1 = require("../../lib/opensVillages");
const resourceTable_1 = require("../../../resources/resourceTable");
const unitTable_1 = require("../../../unit/unitTable");
const terrainTable_1 = require("../../../world/terrainTable");
/** Each thing a village can hold, by the class of what happens. */
exports.villages = new Map([
    [Outcomes_1.AbandonedVillage, 'abandoned'],
    [Outcomes_1.Advance, 'advance'],
    [Outcomes_1.Barbarians, 'barbarians'],
    [Outcomes_1.City, 'city'],
    [Outcomes_1.Gold, 'gold'],
    [Outcomes_1.Nomads, 'settlers'],
    [Outcomes_1.RegionMap, 'map'],
    [Outcomes_1.Unit, 'warrior'],
]);
/** What a village can hold for the unit that reaches it. How likely each is comes after (`discovered`). */
const getRules = (game) => {
    const offer = (village, action, when = () => true) => new Action_1.default(`civ3-goody-hut:goody-hut/action/${village}`, new Criterion_1.default((goodyHut, unit) => (0, opensVillages_1.default)(unit)), new Criterion_1.default(when), new Effect_1.default(action)), citiesOf = (unit) => game.cities.getByPlayer(unit.player());
    return [
        offer('abandoned', (hut, unit) => new Outcomes_1.AbandonedVillage(hut, unit)),
        offer('map', (hut, unit) => new Outcomes_1.RegionMap(hut, unit, game.playerWorlds)),
        offer('gold', (hut, unit) => new Outcomes_1.Gold(hut, unit, game.playerTreasuries, villageTable_1.VILLAGE_GOLD), (hut) => !game.terrainFeatures
            .getByTerrain(hut.tile().terrain())
            .some((feature) => (0, resourceTable_1.resourceEntry)(feature) !== null)),
        offer('advance', (hut, unit) => new Outcomes_1.Advance(hut, unit, game.playerResearch, game.rng), (hut, unit) => (0, era_1.eraIndex)(game.playerResearch.getByPlayer(unit.player())) === 0 &&
            (0, outcomes_1.advanceToLearn)(game.playerResearch)(hut, unit)),
        offer('city', (hut, unit) => new Outcomes_1.City(hut, unit, game.cities, game.rules), (hut, unit) => {
            var _a;
            return ((_a = (0, terrainTable_1.terrainEntry)(hut.tile().terrain())) === null || _a === void 0 ? void 0 : _a.city) === true &&
                (0, outcomes_1.noCityWithin)(1, game.cities)(hut) &&
                game.rules
                    .process(CanFoundCity_1.default, hut.tile(), unit.player())
                    .every((allowed) => allowed);
        }),
        offer('settlers', (hut, unit) => new Outcomes_1.Nomads(hut, unit, Units_1.Settlers, game.rules), (hut, unit) => {
            const cities = citiesOf(unit), rivals = (0, victory_1.contenders)(game);
            return (cities.length <
                game.cities.filter((city) => !city.destroyed() && rivals.includes(city.player())).length /
                    Math.max(1, rivals.length) &&
                !game.units
                    .getByPlayer(unit.player())
                    .some((other) => other instanceof Units_1.Settlers) &&
                !cities.some((city) => { var _a; return ((_a = game.cityBuilds.getByCity(city).building()) === null || _a === void 0 ? void 0 : _a.item()) === Units_1.Settlers; }));
        }),
        offer('warrior', (hut, unit) => new Outcomes_1.Unit(hut, unit, game.rng, game.rules)),
        offer('barbarians', (hut, unit) => new Outcomes_1.Barbarians(hut, unit, game.rules), (hut, unit) => {
            var _a, _b;
            return !(0, hasCivilizationTrait_1.default)(unit.player(), 'expansionist') &&
                citiesOf(unit).length > 0 &&
                // Nor for those with nobody to fight them, or for a scout.
                game.units
                    .getByPlayer(unit.player())
                    .some((other) => other.attack().value() > 0) &&
                !((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.abilities) === null || _b === void 0 ? void 0 : _b.includes('allTerrainAsRoad')) &&
                (0, outcomes_1.noCityWithin)(1, game.cities)(hut);
        }),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map