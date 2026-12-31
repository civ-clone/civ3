"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const terrain_changed_1 = require("./terrain-changed");
const PlantedForest_1 = require("../../PlantedForest");
const Before_1 = require("@civ-clone/core-rule/Priorities/Before");
const TerrainFeatures_1 = require("../../TerrainFeatures");
const beneath_1 = require("../../lib/beneath");
const ClearForest_1 = require("@civ-clone/base-unit-action-clear-forest/ClearForest");
const ClearingForest_1 = require("@civ-clone/base-unit-action-clear-forest/Rules/ClearingForest");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Terrains_1 = require("../../Terrains");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const TerrainChanged_1 = require("@civ-clone/core-world/Rules/TerrainChanged");
/** A forest that goes leaves what was under it, whatever the shared order to clear one makes of the tile. */
const getRules = (game) => [
    new TerrainChanged_1.default('civ3-world:terrain-changed/plant-forest', 
    // Before the terrain's features are moved or lost.
    new Before_1.default(terrain_changed_1.KEEP_FEATURES), new Criterion_1.default((tile, from, to) => to instanceof Terrains_1.Forest && (0, beneath_1.groundOf)(from) !== null), new Effect_1.default((tile, from) => {
        const forests = game.extension(PlantedForest_1.plantedForests), before = forests.on(tile);
        if (before !== null) {
            forests.unregister(before);
        }
        forests.register(new PlantedForest_1.default(tile, (0, beneath_1.groundOf)(from).name, game.terrainFeatures
            .getByTerrain(from)
            .some((feature) => feature instanceof TerrainFeatures_1.Shield)));
    })),
    new TerrainChanged_1.default('civ3-world:terrain-changed/stop-clearing', new Criterion_1.default((tile, from, to) => from instanceof Terrains_1.Forest && !(to instanceof Terrains_1.Forest)), 
    // A warmer world can take a forest before they're done with it: they'd make Plains of whatever is there now. Whoever has
    //  just cleared it isn't busy by now.
    new Effect_1.default((tile) => game.units
        .getByTile(tile)
        .filter((unit) => unit.busy() instanceof ClearingForest_1.default)
        .forEach((unit) => {
        game.pendingEffects.unregister(...game.pendingEffects
            .getByTarget(unit)
            .filter((effect) => effect.handler() === ClearForest_1.COMPLETE));
        unit.setBusy();
        unit.setActive();
    }))),
    new TerrainChanged_1.default('civ3-world:terrain-changed/beneath-forest', 
    // Once everything else has followed the first change.
    new Low_1.default(), new Criterion_1.default((tile, from, to) => from instanceof Terrains_1.Forest && (0, beneath_1.groundOf)(to) !== null), new Effect_1.default((tile, from, to) => {
        const Ground = (0, beneath_1.beneathForest)(tile, game), forests = game.extension(PlantedForest_1.plantedForests), planted = forests.on(tile);
        if (planted !== null) {
            forests.unregister(planted);
        }
        if ((0, beneath_1.groundOf)(to) !== Ground) {
            tile.setTerrain(new Ground());
        }
        if (planted === null || planted === void 0 ? void 0 : planted.shield()) {
            game.terrainFeatures.register(new TerrainFeatures_1.Shield(tile.terrain()));
            tile.clearYieldCache(null);
            game.players.forEach((player) => tile.clearYieldCache(player));
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=beneath-forest.js.map