"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.networkOf = void 0;
const tradeNetwork_1 = require("./tradeNetwork");
const networks = new WeakMap();
/** `game`'s trade network: one for all the rules that ask. */
const networkOf = (game) => {
    var _a;
    const network = (_a = networks.get(game)) !== null && _a !== void 0 ? _a : new tradeNetwork_1.default({
        cityImprovementRegistry: game.cityImprovements,
        cityRegistry: game.cities,
        playerResearchRegistry: game.playerResearch,
        terrainFeatureRegistry: game.terrainFeatures,
        tileImprovementRegistry: game.tileImprovements,
        turn: game.turn,
    });
    networks.set(game, network);
    return network;
};
exports.networkOf = networkOf;
exports.default = exports.networkOf;
//# sourceMappingURL=network.js.map