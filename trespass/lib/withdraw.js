"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.withdraw = exports.wayOut = void 0;
const withdraw_1 = require("@civ-clone/base-territory/withdraw");
const BarbarianCamp_1 = require("../../barbarians/BarbarianCamp");
const UnitImprovements_1 = require("../../unit/UnitImprovements");
const Types_1 = require("../../unit/Types");
const civ1Distance_1 = require("../../world/lib/civ1Distance");
const freshWater_1 = require("../../world/lib/freshWater");
const turnEnd_1 = require("../../unit/Rules/Player/turnEnd");
const ours = (game) => (0, withdraw_1.withdrawal)(game, {
    distance: civ1Distance_1.civ1Distance,
    isByLand: (unit) => unit instanceof Types_1.Land,
    isSafe: (unit, tile) => 
    // Nobody is sent where they'd drown, whatever their civilization knows of the sea.
    !(0, turnEnd_1.mightSink)(unit, false, tile) &&
        // Nor to open a village or scatter a camp.
        game.goodyHuts.getByTile(tile) === null &&
        !game.tileImprovements
            .getByTile(tile)
            .some((improvement) => improvement instanceof BarbarianCamp_1.default),
    // On the sea, and not on a lake.
    isPort: (city) => city
        .tile()
        .getNeighbours()
        .some((tile) => tile.isWater() && !(0, freshWater_1.isLake)(tile)),
    // Not dug in where it is going.
    leaving: (unit) => game.unitImprovements
        .getByUnit(unit)
        .filter((improvement) => improvement instanceof UnitImprovements_1.Fortified)
        .forEach((improvement) => game.unitImprovements.unregister(improvement)),
});
/** The nearest tile that is nobody's or its own for `unit`, by land on the same land, or else its nearest city. */
const wayOut = (unit, game) => ours(game).wayOut(unit);
exports.wayOut = wayOut;
/** Puts each of `units` off the land it is on, and returns those there was somewhere for. */
const withdraw = (units, game) => ours(game).withdraw(units);
exports.withdraw = withdraw;
//# sourceMappingURL=withdraw.js.map