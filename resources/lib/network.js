"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.networkOf = void 0;
const standing_1 = require("../../diplomacy/lib/standing");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const tradeNetwork_1 = require("./tradeNetwork");
const networks = new WeakMap();
/** `game`'s trade network: one for all the rules that ask. */
const networkOf = (game) => {
    var _a;
    const network = (_a = networks.get(game)) !== null && _a !== void 0 ? _a : new tradeNetwork_1.default({
        cityImprovementRegistry: game.cityImprovements,
        cityRegistry: game.cities,
        interactionRegistry: game.interactions,
        playerResearchRegistry: game.playerResearch,
        terrainFeatureRegistry: game.terrainFeatures,
        tileImprovementRegistry: game.tileImprovements,
        turn: game.turn,
    }, 
    // Nobody trades by road through the land of those they are at war with.
    (player, tile) => {
        const holder = (0, TileOwner_1.holderOf)(tile);
        return (holder === null ||
            holder === player ||
            !(0, standing_1.atWar)({ interactionRegistry: game.interactions }, player, holder));
    });
    networks.set(game, network);
    return network;
};
exports.networkOf = networkOf;
exports.default = exports.networkOf;
//# sourceMappingURL=network.js.map