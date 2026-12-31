"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const governmentTileYield_1 = require("../../lib/governmentTileYield");
const Yields_1 = require("../../Yields");
const PlayerGovernmentRegistry_1 = require("@civ-clone/core-government/PlayerGovernmentRegistry");
const TileImprovementRegistry_1 = require("@civ-clone/core-tile-improvement/TileImprovementRegistry");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Terrains_1 = require("../../Terrains");
const TileImprovements_1 = require("../../TileImprovements");
const YieldModifier_1 = require("@civ-clone/core-world/Rules/YieldModifier");
const hasCivilizationTrait_1 = require("../../../civilization/lib/hasCivilizationTrait");
const playerGovernment = (player, playerGovernmentRegistry) => {
    if (player === null) {
        return null;
    }
    try {
        return playerGovernmentRegistry.getByPlayer(player);
    }
    catch (e) {
        // A player with no government yet, such as one being set up.
        if (e instanceof TypeError &&
            e.message.match(/Wrong number of PlayerGovernments/)) {
            return null;
        }
        throw e;
    }
};
const getRules = (tileImprovementRegistry = TileImprovementRegistry_1.instance, playerGovernmentRegistry = PlayerGovernmentRegistry_1.instance) => [
    // Irrigated Desert feeds an Agricultural civilization better, before what its government takes off.
    new YieldModifier_1.default('civ3-world:tile/yield-modifier/agricultural-desert', new Priorities_1.High(), new Criterion_1.default((tile, player) => tile.terrain() instanceof Terrains_1.Desert &&
        player !== null &&
        (0, hasCivilizationTrait_1.default)(player, 'agricultural') &&
        tileImprovementRegistry
            .getByTile(tile)
            .some((improvement) => improvement instanceof TileImprovements_1.Irrigation)), new Effect_1.default((tile, player, yields) => {
        yields.push(new Yields_1.Food(1, TileImprovements_1.Irrigation.name));
    })),
    ...[
        [
            governmentTileYield_1.DESPOTISM_PENALTY,
            (YieldType, value, government) => (0, governmentTileYield_1.despotismPenalty)(value, government),
        ],
        [governmentTileYield_1.TRADE_BONUS, governmentTileYield_1.tradeBonus],
    ].flatMap(([provider, step]) => governmentTileYield_1.governmentTileYieldTypes.map((YieldType) => new YieldModifier_1.default(new Priorities_1.Normal(), new Effect_1.default((tile, player, yields) => {
        const currentTotal = yields
            .filter((tileYield) => tileYield instanceof YieldType)
            .reduce((total, tileYield) => total + tileYield.value(), 0), adjusted = step(YieldType, currentTotal, playerGovernment(player, playerGovernmentRegistry));
        if (adjusted === currentTotal) {
            return;
        }
        yields.push(new YieldType(adjusted - currentTotal, provider));
    })))),
    // Pollution takes one off each of a tile's food, shields and commerce, after everything else.
    ...[Yields_1.Food, Yields_1.Production, Yields_1.Trade].map((YieldType) => new YieldModifier_1.default(new Priorities_1.Low(), new Criterion_1.default((tile) => tileImprovementRegistry
        .getByTile(tile)
        .some((improvement) => improvement instanceof TileImprovements_1.Pollution)), new Effect_1.default((tile, player, yields) => {
        const currentTotal = yields
            .filter((tileYield) => tileYield instanceof YieldType)
            .reduce((total, tileYield) => total + tileYield.value(), 0);
        if (currentTotal > 0) {
            yields.push(new YieldType(-1, TileImprovements_1.Pollution.name));
        }
    }), 
    // What it does, for the Civilopedia.
    new Description_1.default({
        type: 'tile_yield',
        subject: TileImprovements_1.Pollution,
        yield: YieldType,
        value: -1,
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield-modifier.js.map