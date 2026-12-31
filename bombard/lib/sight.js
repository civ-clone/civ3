"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inSight = void 0;
/** The tiles `player` sees now: those in sight of its units, and those next to its cities. */
const inSight = (player, { cities, units }) => new Set([
    ...units
        .getByPlayer(player)
        .filter((unit) => !unit.destroyed())
        .flatMap((unit) => unit.tile().getSurroundingArea(unit.visibility().value()).entries()),
    ...cities
        .getByPlayer(player)
        .filter((city) => !city.destroyed())
        .flatMap((city) => city.tile().getSurroundingArea(1).entries()),
]);
exports.inSight = inSight;
exports.default = exports.inSight;
//# sourceMappingURL=sight.js.map