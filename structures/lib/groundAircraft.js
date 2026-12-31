"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.groundAircraft = void 0;
const aircraft_1 = require("../../bombard/lib/aircraft");
/** Destroys what `player` has based on `tile`, which can be used no more, but for what a city there has room for. */
const groundAircraft = (player, tile, { cities, units }) => {
    var _a;
    if (((_a = cities.getByTile(tile)) === null || _a === void 0 ? void 0 : _a.player()) === player) {
        return;
    }
    units
        .getByTile(tile)
        .filter((unit) => unit.player() === player && !unit.destroyed() && (0, aircraft_1.isAircraft)(unit))
        .forEach((unit) => unit.destroy());
};
exports.groundAircraft = groundAircraft;
exports.default = exports.groundAircraft;
//# sourceMappingURL=groundAircraft.js.map