"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.RESOURCES = exports.SHAPE = void 0;
const TerrainFeatureRegistry_1 = require("@civ-clone/core-terrain-feature/TerrainFeatureRegistry");
const shapeWorld_1 = require("../../lib/shapeWorld");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Shaped_1 = require("@civ-clone/core-world/Rules/Shaped");
const placeResources_1 = require("../../lib/placeResources");
const placeRivers_1 = require("../../lib/placeRivers");
const core_random_1 = require("@civ-clone/core-random");
exports.SHAPE = 'civ3-world:world/shaped/terrain';
exports.RESOURCES = 'civ3-world:world/shaped/resources';
/**
 * Once a generator has made the land: its water is told apart, its rivers run, and its resources are laid. All before
 *  start tiles are chosen, which read what a tile makes. `High`, so an add-on's own `Shaped` rules come after.
 */
const getRules = (terrainFeatureRegistry = TerrainFeatureRegistry_1.instance, randomNumberGenerator = core_random_1.instance) => [
    new Shaped_1.default(exports.SHAPE, new High_1.default(), new Effect_1.default((world) => {
        (0, shapeWorld_1.shapeWater)(world);
        (0, placeRivers_1.default)(world, terrainFeatureRegistry, randomNumberGenerator);
        (0, shapeWorld_1.shapeLand)(world, terrainFeatureRegistry, randomNumberGenerator);
    })),
    new Shaped_1.default(exports.RESOURCES, new High_1.default(), new Effect_1.default((world) => (0, placeResources_1.default)(world, terrainFeatureRegistry, randomNumberGenerator))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=built.js.map