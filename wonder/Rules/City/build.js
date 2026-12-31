"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.citiesNeeded = void 0;
const Units_1 = require("../../../unit/Units");
const UnitImprovements_1 = require("../../../unit/UnitImprovements");
const worldSize_1 = require("../../../world/lib/worldSize");
const build_1 = require("@civ-clone/base-city-improvement-rules/lib/build");
/** How many cities those that need many do in `world`: ten on a Standard one. */
const citiesNeeded = (world) => Math.floor((0, worldSize_1.default)(world).optimalCities / 2);
exports.citiesNeeded = citiesNeeded;
/**
 * What a small Wonder needs that no requirement says: that its player has none already, the cities some want, and the
 *  armies, as many as the entry says or one that has won a battle.
 */
const getRules = (table, game) => {
    const armies = (city) => game.units
        .getByPlayer(city.player())
        .filter((unit) => unit instanceof Units_1.ArmyUnit);
    return table.flatMap(({ building, armiesNeeded, needsManyCities, needsVictoriousArmy }) => [
        (0, build_1.siteRule)(`civ3-wonder:city/build/once-each/${building.name}`, building, (city) => !game.cityImprovements
            .getByType(building)
            .some((built) => built.city().player() === city.player())),
        ...(armiesNeeded === undefined
            ? []
            : [
                (0, build_1.siteRule)(`civ3-wonder:city/build/armies/${building.name}`, building, (city) => armies(city).length >= armiesNeeded),
            ]),
        ...(needsManyCities
            ? [
                (0, build_1.siteRule)(`civ3-wonder:city/build/many-cities/${building.name}`, building, (city) => game.cities
                    .getByPlayer(city.player())
                    .filter((own) => !own.destroyed()).length >=
                    (0, exports.citiesNeeded)(city.tile().map())),
            ]
            : []),
        ...(needsVictoriousArmy
            ? [
                (0, build_1.siteRule)(`civ3-wonder:city/build/victorious-army/${building.name}`, building, (city) => armies(city).some((army) => game.unitImprovements
                    .getByUnit(army)
                    .some((improvement) => improvement instanceof UnitImprovements_1.Victorious))),
            ]
            : []),
    ]);
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map