"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const PlantedForest_1 = require("../../PlantedForest");
const beneath_1 = require("../../lib/beneath");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Terrains_1 = require("../../Terrains");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const TerrainChanged_1 = require("@civ-clone/core-world/Rules/TerrainChanged");
/** A forest that goes leaves what was under it, whatever the shared order to clear one makes of the tile. */
const getRules = (game) => [
    new TerrainChanged_1.default('civ3-world:terrain-changed/plant-forest', new Criterion_1.default((tile, from, to) => to instanceof Terrains_1.Forest && (0, beneath_1.groundOf)(from) !== null), new Effect_1.default((tile, from) => {
        const forests = game.extension(PlantedForest_1.plantedForests), before = forests.on(tile);
        if (before !== null) {
            forests.unregister(before);
        }
        forests.register(new PlantedForest_1.default(tile, (0, beneath_1.groundOf)(from).name));
    })),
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
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=beneath-forest.js.map