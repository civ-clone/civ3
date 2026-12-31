"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../../world/Yields");
const buildings_1 = require("../../lib/buildings");
const CityTileYield_1 = require("@civ-clone/core-city/Rules/CityTileYield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const waterYields = { food: Yields_1.Food, shields: Yields_1.Production, commerce: Yields_1.Trade };
/** One more food, shield or commerce for each building that adds it to each tile its city works. */
const getRules = (table, game) => {
    const affecting = (city, tile, yields) => (0, buildings_1.activeBuildings)(city, game).filter(({ entry }) => (entry.waterYield !== undefined && tile.isWater()) ||
        (entry.commerceOnCommerce && (0, reduceYields_1.reduceYield)(yields, Yields_1.Trade) > 0));
    return [
        new CityTileYield_1.default('civ3-city-improvement:city/tile-yield/buildings', new Criterion_1.default((city, tile, yields) => 
        // Asked of every tile, so the cheap half first.
        tile.isWater() || (0, reduceYields_1.reduceYield)(yields, Yields_1.Trade) > 0), new Effect_1.default((city, tile, yields) => affecting(city, tile, yields).forEach(({ entry, source }) => {
            const YieldType = entry.waterYield === undefined
                ? Yields_1.Trade
                : waterYields[entry.waterYield];
            yields.push(new YieldType(1, source.constructor.name));
        })), new Description_1.default(...table
            .filter((entry) => entry.waterYield || entry.commerceOnCommerce)
            .map((entry) => ({
            type: 'tile_yield',
            subject: entry.building,
            yield: entry.waterYield === undefined
                ? Yields_1.Trade
                : waterYields[entry.waterYield],
            value: 1,
            on: entry.waterYield === undefined ? 'trade' : 'ocean',
        })))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=tile-yield.js.map