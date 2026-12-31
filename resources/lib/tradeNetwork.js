"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TradeNetwork = void 0;
const CityImprovements_1 = require("../../city-improvement/CityImprovements");
const TileImprovements_1 = require("../../world/TileImprovements");
const colonies_1 = require("../../colonies/lib/colonies");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const resourceTable_1 = require("../resourceTable");
const seaRange_1 = require("./seaRange");
/**
 * Which of a player's cities are joined, and what they share. Two cities are joined by a road or railroad between them,
 *  by a Harbor in each and a way by water that the player's ships could sail, or by an Airport in each. A road through
 *  another player's land counts, unless the player is kept out of it (`mayCross`).
 *
 * Worked out when first asked for, and again once anything it depends on has changed: what a city may build asks for it
 *  over and over. Borders that move and ships that sail within a turn count from the next.
 */
class TradeNetwork {
    constructor(registries, mayCross = () => true, 
    // The water a player's trade can't pass, for its enemies' ships.
    closedTo = () => new Set()) {
        this._known = new Map();
        this._closedTo = closedTo;
        this._registries = registries;
        this._mayCross = mayCross;
    }
    /** The group `city` is in: itself alone when it's joined to nothing. */
    groupOf(city) {
        var _a;
        return ((_a = this.groups(city.player()).find(({ cities }) => cities.has(city))) !== null && _a !== void 0 ? _a : {
            cities: new Set([city]),
            resources: new Map(),
        });
    }
    /** The groups `player`'s cities make, each city in one. */
    groups(player) {
        const { cityImprovementRegistry, cityRegistry, interactionRegistry, playerResearchRegistry, tileImprovementRegistry, turn, } = this._registries, cities = cityRegistry
            .getByPlayer(player)
            .filter((city) => !city.destroyed()), 
        // Every one of these goes up or down as something that could join or part cities is built or lost.
        state = [
            turn.value(),
            cities.length,
            cityRegistry.length,
            cityImprovementRegistry.length,
            tileImprovementRegistry.length,
            interactionRegistry.length,
            playerResearchRegistry.getByPlayer(player).complete().length,
        ].join(), known = this._known.get(player);
        if ((known === null || known === void 0 ? void 0 : known[0]) === state) {
            return known[1];
        }
        const groups = this.work(player, cities);
        this._known.set(player, [state, groups]);
        return groups;
    }
    /** How many sources of `Resource` `city` is joined to. */
    sources(city, Resource) {
        var _a;
        return (_a = this.groupOf(city).resources.get(Resource)) !== null && _a !== void 0 ? _a : 0;
    }
    work(player, cities) {
        const { cityImprovementRegistry, playerResearchRegistry, terrainFeatureRegistry, tileImprovementRegistry, } = this._registries, research = playerResearchRegistry.getByPlayer(player), cityAt = new Map(cities.map((city) => [city.tile(), city])), hasRoad = (tile) => cityAt.has(tile) ||
            (this._mayCross(player, tile) &&
                tileImprovementRegistry
                    .getByTile(tile)
                    .some((improvement) => improvement instanceof TileImprovements_1.Road || improvement instanceof TileImprovements_1.Railroad)), with_ = (Improvement) => cities.filter((city) => cityImprovementRegistry
            .getByCity(city)
            .some((improvement) => improvement instanceof Improvement)), joined = new Set(), byLand = [];
        cities.forEach((start) => {
            if (joined.has(start)) {
                return;
            }
            const reached = new Set([start.tile()]), queue = [start.tile()];
            for (let tile = queue.pop(); tile !== undefined; tile = queue.pop()) {
                const city = cityAt.get(tile);
                if (city !== undefined) {
                    joined.add(city);
                }
                tile.getNeighbours().forEach((next) => {
                    if (!reached.has(next) && hasRoad(next)) {
                        reached.add(next);
                        queue.push(next);
                    }
                });
            }
            byLand.push([...reached]);
        });
        // Groups with an Airport each are one, and so are those with Harbors on water the player's ships can cross.
        const groupOf = new Map();
        byLand.forEach((tiles, index) => tiles.forEach((tile) => {
            const city = cityAt.get(tile);
            if (city !== undefined) {
                groupOf.set(city, index);
            }
        }));
        const parent = byLand.map((_, index) => index), root = (index) => parent[index] === index ? index : root(parent[index]), join = (joinedCities) => joinedCities.slice(1).forEach((city) => {
            parent[root(groupOf.get(city))] = root(groupOf.get(joinedCities[0]));
        });
        join(with_(CityImprovements_1.Airport));
        const ports = with_(CityImprovements_1.Harbour);
        if (ports.length > 1) {
            (0, seaRange_1.seaRange)(ports, player, research, this._closedTo(player)).forEach(join);
        }
        const groups = new Map();
        byLand.forEach((tiles, index) => {
            var _a;
            const key = root(index), group = (_a = groups.get(key)) !== null && _a !== void 0 ? _a : { cities: new Set(), resources: new Map() };
            groups.set(key, group);
            tiles.forEach((tile) => {
                var _a;
                const city = cityAt.get(tile);
                if (city !== undefined) {
                    group.cities.add(city);
                }
                if (city === undefined &&
                    (0, TileOwner_1.holderOf)(tile) !== player &&
                    ((_a = (0, colonies_1.colonyOn)(tile, {
                        tileImprovements: tileImprovementRegistry,
                    })) === null || _a === void 0 ? void 0 : _a.player()) !== player) {
                    return;
                }
                terrainFeatureRegistry
                    .getByTerrain(tile.terrain())
                    .forEach((feature) => {
                    var _a;
                    const entry = (0, resourceTable_1.resourceEntry)(feature);
                    if (entry === null ||
                        entry.kind === 'bonus' ||
                        (entry.revealedBy !== undefined &&
                            !research.completed(entry.revealedBy))) {
                        return;
                    }
                    group.resources.set(entry.resource, ((_a = group.resources.get(entry.resource)) !== null && _a !== void 0 ? _a : 0) + 1);
                });
            });
        });
        return [...groups.values()];
    }
}
exports.TradeNetwork = TradeNetwork;
exports.default = TradeNetwork;
//# sourceMappingURL=tradeNetwork.js.map