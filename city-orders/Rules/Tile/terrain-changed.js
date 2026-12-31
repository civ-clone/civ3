"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const ClearedForest_1 = require("../../ClearedForest");
const given_1 = require("../../lib/given");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Terrains_1 = require("../../../world/Terrains");
const TerrainChanged_1 = require("@civ-clone/core-world/Rules/TerrainChanged");
const Terraforms_1 = require("@civ-clone/base-unit-trait-terraforms/Terraforms");
/** The first time a tile's forest is cleared, by those at work on it, their nearest city has its shields. */
const getRules = (game) => [
    new TerrainChanged_1.default('civ3-city-orders:terrain-changed/forest-shields', new Criterion_1.default((tile, from, to) => from instanceof Terrains_1.Forest &&
        !(to instanceof Terrains_1.Forest) &&
        !game.extension(ClearedForest_1.clearedForests).has(tile)), new Effect_1.default((tile) => {
        // Not by a warmer world, under soldiers who happen to be there.
        const unit = game.units
            .getByTile(tile)
            .find((unit) => unit.hasTrait(Terraforms_1.default));
        if (unit === undefined) {
            return;
        }
        game.extension(ClearedForest_1.clearedForests).register(new ClearedForest_1.default(tile));
        const [city] = game.cities
            .getByPlayer(unit.player())
            .filter((city) => !city.destroyed())
            .sort((a, b) => a.tile().distanceFrom(tile) - b.tile().distanceFrom(tile));
        if (city !== undefined && (0, given_1.takesShields)(city, game)) {
            (0, given_1.giveShields)(city, given_1.FOREST_SHIELDS, 'ClearForest', game);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=terrain-changed.js.map