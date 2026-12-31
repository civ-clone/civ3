"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.customLimits = exports.newGameSizes = exports.MOST_PLAYERS = void 0;
const WorldSize_1 = require("@civ-clone/core-world-generator/WorldSize");
const WorldSizeRegistry_1 = require("@civ-clone/core-world-generator/WorldSizeRegistry");
const worldSize_1 = require("./lib/worldSize");
// The rules file's sizes, each as many tiles as `worldSizes` has it, counted across (half as many as the game's own
//  doubled count) and down. A game may have as many civilizations as the largest is meant for.
const dimensions = [
    ['tiny', 30, 60],
    ['small', 40, 80],
    ['normal', 50, 100],
    ['large', 65, 130],
    ['huge', 80, 160],
];
exports.MOST_PLAYERS = 16;
const players = { minPlayers: 2, maxPlayers: exports.MOST_PLAYERS };
const newGameSizes = () => dimensions.map(([key, width, height], index) => new WorldSize_1.default(key, width, height, {
    topologyId: 'staggered-iso',
    ...players,
    players: worldSize_1.worldSizes[index].civilizations,
    earth: false,
}));
exports.newGameSizes = newGameSizes;
exports.customLimits = Object.freeze({
    topologyId: 'staggered-iso',
    minWidth: 16,
    maxWidth: 128,
    minHeight: 16,
    maxHeight: 256,
    minArea: 1000,
    maxArea: 16000,
    ...players,
    players: 8,
});
const register = (registry = WorldSizeRegistry_1.instance) => {
    registry.register(...(0, exports.newGameSizes)().filter((size) => registry.getByKey(size.key()) === null));
    registry.setCustomLimits(exports.customLimits);
};
exports.register = register;
//# sourceMappingURL=WorldSizes.js.map