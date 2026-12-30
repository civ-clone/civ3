"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Units_1 = require("../../../unit/Units");
const UnitImprovements_1 = require("../../../unit/UnitImprovements");
const build_1 = require("@civ-clone/base-city-improvement-rules/lib/build");
/**
 * What a small Wonder needs that no requirement says: that its player has none already, and the armies some want, as many
 *  as the entry says or one that has won a battle.
 */
const getRules = (table, game) => {
    const armies = (city) => game.units
        .getByPlayer(city.player())
        .filter((unit) => unit instanceof Units_1.ArmyUnit);
    return table.flatMap(({ building, armiesNeeded, needsVictoriousArmy }) => [
        (0, build_1.siteRule)(`civ3-wonder:city/build/once-each/${building.name}`, building, (city) => !game.cityImprovements
            .getByType(building)
            .some((built) => built.city().player() === city.player())),
        ...(armiesNeeded === undefined
            ? []
            : [
                (0, build_1.siteRule)(`civ3-wonder:city/build/armies/${building.name}`, building, (city) => armies(city).length >= armiesNeeded),
            ]),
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