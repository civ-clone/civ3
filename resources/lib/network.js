"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.networkOf = void 0;
const CityImprovements_1 = require("../../city-improvement/CityImprovements");
const Advances_1 = require("../../science/Advances");
const Terrains_1 = require("../../world/Terrains");
const TileImprovements_1 = require("../../world/TileImprovements");
const Types_1 = require("../../unit/Types");
const TradeNetwork_1 = require("@civ-clone/base-trade-network/TradeNetwork");
const standing_1 = require("../../diplomacy/lib/standing");
const colonies_1 = require("../../colonies/lib/colonies");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const lending_1 = require("@civ-clone/base-deal-term-resource/lending");
const resourceTable_1 = require("../resourceTable");
const networks = new WeakMap();
/** Civilization III's roads, Harbors and Airports, for the trade network. */
const makeNetwork = (game) => {
    const areAtWar = (player, other) => (0, standing_1.atWar)({ interactionRegistry: game.interactions }, player, other), withOne = (cities, Improvement) => cities.filter((city) => game.cityImprovements
        .getByCity(city)
        .some((improvement) => improvement instanceof Improvement));
    return new TradeNetwork_1.TradeNetwork({
        cityImprovementRegistry: game.cityImprovements,
        cityRegistry: game.cities,
        interactionRegistry: game.interactions,
        playerResearchRegistry: game.playerResearch,
        tileImprovementRegistry: game.tileImprovements,
        turn: game.turn,
    }, {
        airports: (_, cities) => withOne(cities, CityImprovements_1.Airport),
        capital: (_, cities) => { var _a; return (_a = withOne(cities, CityImprovements_1.Palace)[0]) !== null && _a !== void 0 ? _a : null; },
        // Nobody trades by road through the land of those they are at war with.
        carriesTrade: (player) => (tile) => {
            const holder = (0, TileOwner_1.holderOf)(tile);
            return ((holder === null || holder === player || !areAtWar(player, holder)) &&
                game.tileImprovements
                    .getByTile(tile)
                    .some((improvement) => improvement instanceof TileImprovements_1.Road || improvement instanceof TileImprovements_1.Railroad));
        },
        // Nor by water past a ship of theirs, or of the barbarians.
        closedTo: (player) => new Set(game.units
            .filter((unit) => unit instanceof Types_1.Naval &&
            !unit.destroyed() &&
            unit.player() !== player &&
            unit.tile().isWater() &&
            ((0, isBarbarian_1.default)(unit.player()) || areAtWar(player, unit.player())))
            .map((unit) => unit.tile())),
        loansOf: (player) => (0, lending_1.loansOf)(game, player),
        ports: (_, cities) => withOne(cities, CityImprovements_1.Harbour),
        // The Coast always, the Sea with Astronomy, and the Ocean with Navigation or Magnetism.
        sails: (player) => {
            const research = game.playerResearch.getByPlayer(player), sea = research.completed(Advances_1.Astronomy), ocean = research.completed(Advances_1.Navigation) || research.completed(Advances_1.Magnetism);
            return (tile) => {
                const terrain = tile.terrain();
                return (terrain instanceof Terrains_1.Coast ||
                    (sea && terrain instanceof Terrains_1.Sea) ||
                    (ocean && terrain instanceof Terrains_1.Ocean));
            };
        },
        // A strategic resource or luxury they know of, on land they or their colony hold.
        supplies: (player) => {
            const research = game.playerResearch.getByPlayer(player);
            return (tile) => {
                var _a, _b;
                return ((_a = game.cities.getByTile(tile)) === null || _a === void 0 ? void 0 : _a.player()) !== player &&
                    (0, TileOwner_1.holderOf)(tile) !== player &&
                    ((_b = (0, colonies_1.colonyOn)(tile, game)) === null || _b === void 0 ? void 0 : _b.player()) !== player
                    ? []
                    : game.terrainFeatures
                        .getByTerrain(tile.terrain())
                        .map(resourceTable_1.resourceEntry)
                        .filter((entry) => entry !== null &&
                        entry.kind !== 'bonus' &&
                        (entry.revealedBy === undefined ||
                            research.completed(entry.revealedBy)))
                        .map((entry) => entry.resource);
            };
        },
    });
};
/** `game`'s trade network: one for all the rules that ask. */
const networkOf = (game) => {
    var _a;
    const network = (_a = networks.get(game)) !== null && _a !== void 0 ? _a : makeNetwork(game);
    networks.set(game, network);
    return network;
};
exports.networkOf = networkOf;
exports.default = exports.networkOf;
//# sourceMappingURL=network.js.map