"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.infect = exports.diseaseChance = exports.restingUnwell = exports.UNIT_DISEASE_CHANCE = exports.DISEASE_VICTIMS = exports.DISEASE_CHANCE = void 0;
const Terrains_1 = require("../../world/Terrains");
const Advances_1 = require("../../science/Advances");
const UnitImprovements_1 = require("../../unit/UnitImprovements");
const Types_1 = require("../../unit/Types");
/** How likely each tile that breeds disease is to bring it, each turn it is worked. */
exports.DISEASE_CHANCE = 0.005;
/** It strikes two turns running, so that many people are lost, while the city has them to spare. Ours takes both at once. */
exports.DISEASE_VICTIMS = 2;
const breeding = [Terrains_1.FloodPlain, Terrains_1.Jungle, Terrains_1.Swamp];
/** Whether land breeds disease for `player`: Sanitation makes Flood Plains safe. */
const isUnhealthy = (player, { playerResearch }) => {
    const safe = playerResearch.getByPlayer(player).completed(Advances_1.Sanitation)
        ? Terrains_1.FloodPlain
        : null;
    return (tile) => breeding.some((TerrainType) => TerrainType !== safe && tile.terrain() instanceof TerrainType);
};
/** How likely each unit dug in on such land is to be lost to it each turn. No source has the number: it is mine. */
exports.UNIT_DISEASE_CHANCE = 0.005;
/** The units that could fall ill where they are dug in, outside any city. */
const restingUnwell = (game) => game.units.filter((unit) => unit instanceof Types_1.Land &&
    !unit.destroyed() &&
    isUnhealthy(unit.player(), game)(unit.tile()) &&
    game.cities.getByTile(unit.tile()) === null &&
    game.unitImprovements
        .getByUnit(unit)
        .some((improvement) => improvement instanceof UnitImprovements_1.Fortified));
exports.restingUnwell = restingUnwell;
/** How likely `city` is to fall ill this turn, by the land its people work. */
const diseaseChance = (city, game) => exports.DISEASE_CHANCE *
    game.workedTiles
        .getTilesByCity(city)
        .entries()
        .filter(isUnhealthy(city.player(), game)).length;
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