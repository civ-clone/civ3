"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.worldSizeOf = exports.nearestSize = exports.worldSizes = void 0;
const size = (tiles, civilizations, optimalCities, techRate, startDistance, cultureToWin) => ({
    tiles,
    civilizations,
    optimalCities,
    techRate,
    startDistance,
    cultureToWin,
});
/** Tiny, Small, Standard, Large and Huge. */
exports.worldSizes = [
    size(1800, 4, 14, 160, 11, 60000),
    size(3200, 6, 17, 200, 11, 80000),
    size(5000, 8, 20, 240, 12, 100000),
    size(8450, 12, 28, 320, 18, 130000),
    size(12800, 16, 36, 400, 24, 160000),
];
const standard = exports.worldSizes[2];
/** The size nearest a world of `tiles` tiles, by the ratio between them, as a world here can be any size. */
const nearestSize = (tiles) => exports.worldSizes.reduce((nearest, candidate) => Math.abs(Math.log(candidate.tiles / tiles)) <
    Math.abs(Math.log(nearest.tiles / tiles))
    ? candidate
    : nearest, standard);
exports.nearestSize = nearestSize;
/** The size `world` plays as, and Standard with no world yet. */
const worldSizeOf = (world) => world === null ? standard : (0, exports.nearestSize)(world.width() * world.height());
exports.worldSizeOf = worldSizeOf;
exports.default = exports.worldSizeOf;
//# sourceMappingURL=worldSize.js.map