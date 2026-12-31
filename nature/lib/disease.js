"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.infect = exports.diseaseChance = exports.DISEASE_VICTIMS = exports.DISEASE_CHANCE = void 0;
const Terrains_1 = require("../../world/Terrains");
const Advances_1 = require("../../science/Advances");
/** How likely each tile that breeds disease is to bring it, each turn it is worked. */
exports.DISEASE_CHANCE = 0.005;
/** It strikes two turns running, so that many people are lost, while the city has them to spare. Ours takes both at once. */
exports.DISEASE_VICTIMS = 2;
const breeding = [Terrains_1.FloodPlain, Terrains_1.Jungle, Terrains_1.Swamp];
/** How likely `city` is to fall ill this turn, by the land its people work. Sanitation makes Flood Plains safe. */
const diseaseChance = (city, { playerResearch, workedTiles }) => {
    const safe = playerResearch.getByPlayer(city.player()).completed(Advances_1.Sanitation)
        ? Terrains_1.FloodPlain
        : null;
    return (exports.DISEASE_CHANCE *
        workedTiles
            .getTilesByCity(city)
            .entries()
            .filter((tile) => breeding.some((TerrainType) => TerrainType !== safe && tile.terrain() instanceof TerrainType)).length);
};
exports.diseaseChance = diseaseChance;
/** What `city`'s disease does, if it has one to spare: takes its people, but never the last. Returns how many. */
const infect = (city, { cityGrowth }) => {
    const growth = cityGrowth.getByCity(city), lost = Math.min(exports.DISEASE_VICTIMS, growth.size() - 1);
    for (let i = 0; i < lost; i++) {
        growth.shrink();
    }
    return Math.max(0, lost);
};
exports.infect = infect;
//# sourceMappingURL=disease.js.map