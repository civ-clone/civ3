"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.leaveCrater = exports.CRATER_CHANCE = void 0;
const Crater_1 = require("../../world/Crater");
const TileImprovements_1 = require("../../world/TileImprovements");
const unitTable_1 = require("../../unit/unitTable");
/** How often one is left, where it can be. The rules say only that it may be. */
exports.CRATER_CHANCE = 0.5;
/**
 * Leaves a crater where `unit`'s shots have just done for the last unit or improvement on `tile`, as the heavier guns
 *  may: never in a city or at sea, nor where the land is spoilt already.
 */
const leaveCrater = (unit, tile, struck, game) => {
    var _a, _b;
    if (!((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.bombard) === null || _b === void 0 ? void 0 : _b.craters) ||
        !tile.isLand() ||
        game.cities.getByTile(tile) !== null) {
        return;
    }
    const improvements = game.tileImprovements.getByTile(tile), units = game.units.getByTile(tile).filter((other) => !other.destroyed()), killed = struck.some((target) => target.kind === 'unit' && target.unit.destroyed()), wrecked = struck.some((target) => target.kind === 'improvement');
    if (improvements.some((improvement) => improvement instanceof TileImprovements_1.Pollution) ||
        !((killed && units.length === 0) ||
            (wrecked && improvements.length === 0)) ||
        game.rng() >= exports.CRATER_CHANCE) {
        return;
    }
    new Crater_1.Crater(tile, game.rules);
};
exports.leaveCrater = leaveCrater;
exports.default = exports.leaveCrater;
//# sourceMappingURL=craters.js.map