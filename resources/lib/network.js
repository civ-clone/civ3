"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.networkOf = void 0;
const Types_1 = require("../../unit/Types");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const standing_1 = require("../../diplomacy/lib/standing");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const lending_1 = require("@civ-clone/base-deal-term-resource/lending");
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
    }, 
    // Nor by water past a ship of theirs, or of the barbarians.
    (player) => new Set(game.units
        .filter((unit) => unit instanceof Types_1.Naval &&
        !unit.destroyed() &&
        unit.player() !== player &&
        unit.tile().isWater() &&
        ((0, isBarbarian_1.default)(unit.player()) ||
            (0, standing_1.atWar)({ interactionRegistry: game.interactions }, player, unit.player())))
        .map((unit) => unit.tile())), (player) => (0, lending_1.loansOf)(game, player));
    networks.set(game, network);
    return network;
};
exports.networkOf = networkOf;
exports.default = exports.networkOf;
//# sourceMappingURL=network.js.map