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
 *  over and over. Borders that move, ships that sail and buildings that are lost within a turn count from the next.
 */
class TradeNetwork {
    constructor(registries, mayCross = () => true, 
    // The water a player's trade can't pass, for its enemies' ships.
    closedTo = () => new Set(), 
    // What a player lends and borrows.
    loansOf = () => []) {
        this._known = new Map();
        this._joined = new Map();
        this._lent = new Map();
        this._closedTo = closedTo;
        this._loansOf = loansOf;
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
    /** The groups `player`'s cities make, each city in one, with what is lent gone from the capital's and what is borrowed in it. */
    groups(player) {
        const loans = this._loansOf(player), reach = this.reachOf(player), { capital, groups } = reach;
        if (loans.length === 0 || capital === null) {
            return groups;
        }
        const state = loans
            .map((loan) => [loan.from() === player, loan.amount(), loan.resource().name].join())
            .join(';'), known = this._lent.get(player);
        if ((known === null || known === void 0 ? void 0 : known[0]) === state && known[1] === reach) {
            return known[2];
        }
        const resources = new Map(capital.group.resources);
        loans.forEach((loan) => {
            var _a;
            const resource = loan.resource();
            resources.set(resource, ((_a = resources.get(resource)) !== null && _a !== void 0 ? _a : 0) +
                (loan.to() === player ? loan.amount() : 0 - loan.amount()));
        });
        resources.forEach((amount, resource) => {
            if (amount <= 0) {
                resources.delete(resource);
            }
        });
        const adjusted = groups.map((group) => group === capital.group ? { ...group, resources } : group);
        this._lent.set(player, [state, reach, adjusted]);
        return adjusted;
    }
    /** The city `player`'s Palace is in, or `null` while they have none. */
    capitalOf(player) {
        var _a, _b;
        return (_b = (_a = this.reachOf(player).capital) === null || _a === void 0 ? void 0 : _a.city) !== null && _b !== void 0 ? _b : null;
    }
    /** Whether a road joins `tile` to `player`'s capital, or to any city that is joined to it. */
    reaches(player, tile) {
        return this.reachOf(player).land.some(({ tiles }) => tiles.has(tile));
    }
    /** How many sources of `Resource` of their own `player`'s capital is joined to, whatever they lend of them. */
    supplied(player, Resource) {
        var _a, _b;
        return ((_b = (_a = this.reachOf(player).capital) === null || _a === void 0 ? void 0 : _a.group.resources.get(Resource)) !== null && _b !== void 0 ? _b : 0);
    }
    /**
     * Whether trade can go between two players' capitals: by road, by Airports joined to each, or between Harbors
     *  joined to each, by water that the ships of either could sail and no enemy of either has a ship on.
     */
    areJoined(player, other) {
        var _a, _b;
        const [ours, theirs] = [player, other].map((one) => this.reachOf(one)), state = [player, other].map((one) => this._known.get(one)[0]).join(';'), known = (_a = this._joined.get(player)) === null || _a === void 0 ? void 0 : _a.get(other);
        if ((known === null || known === void 0 ? void 0 : known[0]) === state) {
            return known[1];
        }
        const closed = new Set([player, other].flatMap((one) => [...this._closedTo(one)])), joined = ours.capital !== null &&
            theirs.capital !== null &&
            ((ours.hasAirport && theirs.hasAirport) ||
                // Between any two cities joined to each, which both have to be let through to.
                ours.land.some(({ cities, tiles }) => theirs.land.some((road) => road.cities.some((tile) => tiles.has(tile)) &&
                    cities.some((tile) => road.tiles.has(tile)))) ||
                (ours.ports.length > 0 &&
                    theirs.ports.length > 0 &&
                    [player, other].some((sailor) => (0, seaRange_1.seaRange)([...ours.ports, ...theirs.ports], sailor, this._registries.playerResearchRegistry.getByPlayer(sailor), closed).some((cities) => [ours, theirs].every(({ ports }) => ports.some((port) => cities.includes(port)))))));
        this._joined.set(player, ((_b = this._joined.get(player)) !== null && _b !== void 0 ? _b : new Map()).set(other, [state, joined]));
        return joined;
    }
    reachOf(player) {
        const { cityImprovementRegistry, cityRegistry, interactionRegistry, playerResearchRegistry, tileImprovementRegistry, turn, } = this._registries, cities = cityRegistry
            .getByPlayer(player)
            .filter((city) => !city.destroyed()), 
        // Each of these changes as something that could join or part cities is built, or most of them as it's lost.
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
        const reach = this.work(player, cities);
        this._known.set(player, [state, reach]);
        return reach;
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
        const airports = with_(CityImprovements_1.Airport), ports = with_(CityImprovements_1.Harbour);
        join(airports);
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
        const [capital = null] = with_(CityImprovements_1.Palace), isWithCapital = (index) => capital !== null && root(index) === root(groupOf.get(capital)), isJoinedTo = (city) => isWithCapital(groupOf.get(city));
        return {
            capital: capital === null
                ? null
                : { city: capital, group: groups.get(root(groupOf.get(capital))) },
            groups: [...groups.values()],
            hasAirport: airports.some(isJoinedTo),
            land: byLand
                .filter((_, index) => isWithCapital(index))
                .map((tiles) => ({
                cities: tiles.filter((tile) => cityAt.has(tile)),
                tiles: new Set(tiles),
            })),
            ports: ports.filter(isJoinedTo),
        };
    }
}
exports.TradeNetwork = TradeNetwork;
exports.default = TradeNetwork;
//# sourceMappingURL=tradeNetwork.js.map