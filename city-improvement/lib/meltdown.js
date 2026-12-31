"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.meltdown = exports.MELTDOWN_ODDS = void 0;
const CityGrowthRegistry_1 = require("@civ-clone/core-city-growth/CityGrowthRegistry");
const CityImprovementRegistry_1 = require("@civ-clone/core-city-improvement/CityImprovementRegistry");
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
const Engine_1 = require("@civ-clone/core-engine/Engine");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const TileImprovementRegistry_1 = require("@civ-clone/core-tile-improvement/TileImprovementRegistry");
const CityImprovements_1 = require("../CityImprovements");
const TileImprovements_1 = require("../../world/TileImprovements");
const core_random_1 = require("@civ-clone/core-random");
/** How often, in each turn of disorder, a Nuclear Plant melts down: as often as a riot destroys any building. */
exports.MELTDOWN_ODDS = 1 / 5;
/**
 * A Nuclear Plant's meltdown in `city`: half the people of the city, and of any beside it, are lost, and each tile of land
 *  there without a city is polluted 2 times in 3. Then the plant is gone.
 */
const meltdown = (city, { cityGrowthRegistry = CityGrowthRegistry_1.instance, cityImprovementRegistry = CityImprovementRegistry_1.instance, cityRegistry = CityRegistry_1.instance, engine = Engine_1.instance, randomNumberGenerator = core_random_1.instance, ruleRegistry = RuleRegistry_1.instance, tileImprovementRegistry = TileImprovementRegistry_1.instance, } = {}) => {
    var _a;
    const plants = cityImprovementRegistry
        .getByCity(city)
        .filter((improvement) => improvement instanceof CityImprovements_1.NuclearPlant), cause = (_a = plants[0]) !== null && _a !== void 0 ? _a : null, area = [city.tile(), ...city.tile().getNeighbours()];
    engine.emit('city:nuclear-meltdown', city);
    area.forEach((tile) => {
        const cityThere = cityRegistry.getByTile(tile);
        if (cityThere === null) {
            return;
        }
        const cityGrowth = cityGrowthRegistry.getByCity(cityThere), loss = Math.floor(cityGrowth.size() / 2);
        for (let i = 0; i < loss; i++) {
            cityGrowth.shrink(cause);
        }
    });
    area
        .filter((tile) => tile.isLand() &&
        cityRegistry.getByTile(tile) === null &&
        !tileImprovementRegistry
            .getByTile(tile)
            .some((improvement) => improvement instanceof TileImprovements_1.Pollution))
        .forEach((tile) => {
        if (randomNumberGenerator() >= 2 / 3) {
            return;
        }
        // Building it processes `Built`, which puts it on the tile.
        new TileImprovements_1.Pollution(tile, ruleRegistry);
    });
    plants.forEach((plant) => plant.destroy());
};
exports.meltdown = meltdown;
exports.default = exports.meltdown;
//# sourceMappingURL=meltdown.js.map