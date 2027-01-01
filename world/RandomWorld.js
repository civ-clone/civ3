"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.randomWorld = void 0;
const Terrains_1 = require("./Terrains");
/**
 * What a random world is made of: Tundra for the original's Glacier, as this game has none. Its rivers are laid once it's there
 *  (`lib/placeRivers`), as many as it has land for, whatever its size. The water is told apart then too, and some of the
 *  land changed (`lib/shapeWorld`).
 */
exports.randomWorld = {
    id: 'civ3-random',
    evenly: true,
    // The manual's 80, 70 and 60% ocean.
    land: [0.2, 0.3, 0.4],
    // All of it would be land that can be walked and settled, from one continent to the next.
    poles: false,
    rivers: false,
    youngIsRough: true,
    terrainTypes: [
        Terrains_1.Desert,
        Terrains_1.Plains,
        Terrains_1.Grassland,
        Terrains_1.Forest,
        Terrains_1.Hills,
        Terrains_1.Mountains,
        Terrains_1.Tundra,
        Terrains_1.Tundra,
        Terrains_1.Swamp,
        Terrains_1.Jungle,
        Terrains_1.Ocean,
    ],
};
exports.default = exports.randomWorld;
//# sourceMappingURL=RandomWorld.js.map