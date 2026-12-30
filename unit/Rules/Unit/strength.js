"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.defenceBonuses = exports.terrainDefence = exports.METROPOLIS = exports.CITY = exports.CITY_SIZE = exports.TOWN_SIZE = exports.RIVER = exports.FORTRESS = exports.FORTIFIED = void 0;
const Types_1 = require("../../Types");
const buildings_1 = require("../../../city-improvement/lib/buildings");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const UnitImprovements_1 = require("../../UnitImprovements");
const TileImprovements_1 = require("../../../world/TileImprovements");
const Strength_1 = require("@civ-clone/core-unit/Rules/Strength");
const river_1 = require("../../../world/lib/river");
const terrainTable_1 = require("../../../world/terrainTable");
/** What a fortified unit, one in a Fortress and one attacked over a river add to their defence, in percent. */
exports.FORTIFIED = 25;
exports.FORTRESS = 50;
exports.RIVER = 25;
/** The largest a town grows, and a city, before it is a city and a metropolis. */
exports.TOWN_SIZE = 6;
exports.CITY_SIZE = 12;
/** What a city and a metropolis add to the defence of the land units in them, in percent. A town adds nothing. */
exports.CITY = 50;
exports.METROPOLIS = 100;
/** Each terrain that helps its defender, with what the defence is multiplied by there. */
exports.terrainDefence = terrainTable_1.terrainTable
    .filter(({ defence }) => defence > 0)
    .map(({ terrain, defence }) => [terrain, 1 + defence / 100]);
/**
 * What adds to `defender`'s defence where it stands, each in percent under the name of what gives it. They are added
 *  together, never multiplied. A river counts when the attack comes from a tile without one, as rivers here run over
 *  tiles and not between them. With no `attacker`, for showing what the unit has, neither it nor what only stops ships
 *  counts.
 */
const defenceBonuses = (defender, attacker, game) => {
    var _a, _b;
    if (defender instanceof Types_1.Air || defender instanceof Types_1.Naval) {
        return [];
    }
    const tile = defender.tile(), bonuses = [
        [
            tile.terrain().constructor.name,
            (_b = (_a = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _a === void 0 ? void 0 : _a.defence) !== null && _b !== void 0 ? _b : 0,
        ],
    ], city = game.cities.getByTile(tile);
    if (city !== null) {
        const size = game.cityGrowth.getByCity(city).size();
        bonuses.push(size > exports.CITY_SIZE
            ? ['Metropolis', exports.METROPOLIS]
            : ['City', size > exports.TOWN_SIZE ? exports.CITY : 0], ...(0, buildings_1.activeBuildings)(city, game)
            .filter(({ entry }) => (!entry.townOnly || size <= exports.TOWN_SIZE) &&
            (!entry.againstShips || attacker instanceof Types_1.Naval))
            .map(({ entry }) => {
            var _a;
            return [
                entry.building.name,
                (_a = entry.defencePercent) !== null && _a !== void 0 ? _a : 0,
            ];
        }));
    }
    else if (game.tileImprovements
        .getByTile(tile)
        .some((improvement) => improvement instanceof TileImprovements_1.Fortress)) {
        bonuses.push([TileImprovements_1.Fortress.name, exports.FORTRESS]);
    }
    if (game.unitImprovements
        .getByUnit(defender)
        .some((improvement) => improvement instanceof UnitImprovements_1.Fortified)) {
        bonuses.push([UnitImprovements_1.Fortified.name, exports.FORTIFIED]);
    }
    if (attacker !== null &&
        (0, river_1.default)(tile, game.terrainFeatures) &&
        !(0, river_1.default)(attacker.tile(), game.terrainFeatures)) {
        bonuses.push(['River', exports.RIVER]);
    }
    return bonuses.filter(([, percent]) => percent > 0);
};
exports.defenceBonuses = defenceBonuses;
const getRules = (game) => [
    new Strength_1.default('civ3-unit:unit/strength/defence-bonuses', new Effect_1.default((attacker, defender, attack, defence) => {
        const own = defence.value();
        (0, exports.defenceBonuses)(defender, attacker, game).forEach(([name, percent]) => defence.add((own * percent) / 100, name));
    }), new Description_1.default(...buildings_1.allBuildings
        .filter(({ defencePercent }) => defencePercent !== undefined)
        .map(({ building, defencePercent }) => ({
        type: 'defence_multiplier',
        subject: building,
        value: 1 + defencePercent / 100,
    })), {
        type: 'square_defence_multiplier',
        subject: TileImprovements_1.Fortress,
        value: 1 + exports.FORTRESS / 100,
        unit: Types_1.Land,
    }, ...exports.terrainDefence.map(([subject, value]) => ({
        type: 'defence_bonus',
        subject,
        value,
    })))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=strength.js.map