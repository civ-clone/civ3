"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sumOf = exports.hasActive = exports.activeBuildings = exports.playerHas = exports.reaching = exports.playerBuildings = exports.isObsolete = exports.buildingEntry = exports.allBuildings = void 0;
const buildingTable_1 = require("../buildingTable");
const smallWonderTable_1 = require("../../wonder/smallWonderTable");
const wonderTable_1 = require("../../wonder/wonderTable");
/** Every building, Great Wonder and small Wonder. */
exports.allBuildings = [
    ...buildingTable_1.buildingTable,
    ...wonderTable_1.wonderTable,
    ...smallWonderTable_1.smallWonderTable,
];
const byType = new Map(exports.allBuildings.map((entry) => [entry.building, entry]));
/** What the rules say of `Building`, or `null` for one from another set. */
const buildingEntry = (Building) => { var _a; return (_a = byType.get(Building)) !== null && _a !== void 0 ? _a : null; };
exports.buildingEntry = buildingEntry;
/** Whether what `entry` does has ended for `player`, who has learnt the advance that ends it. */
const isObsolete = ({ obsoleteWith }, player, { playerResearch }) => obsoleteWith !== undefined &&
    playerResearch.getByPlayer(player).completed(obsoleteWith);
exports.isObsolete = isObsolete;
const activeIn = (city, game) => game.cityImprovements
    .getByCity(city)
    .flatMap((source) => {
    const entry = (0, exports.buildingEntry)(source.constructor);
    return entry === null || (0, exports.isObsolete)(entry, city.player(), game)
        ? []
        : [{ entry, source, given: false }];
});
/** Everything built by `player` that still does something, wherever it stands. */
const playerBuildings = (player, game) => game.cities
    .getByPlayer(player)
    .flatMap((city) => activeIn(city, game));
exports.playerBuildings = playerBuildings;
const sameContinent = (city, other, { landMasses }) => {
    var _a, _b;
    return city === other ||
        ((_b = (_a = landMasses.getByTile(other.tile())) === null || _a === void 0 ? void 0 : _a.hasTile(city.tile())) !== null && _b !== void 0 ? _b : false);
};
/** The Wonders among `wonders` that reach `city`: those with an effect elsewhere, each as far as its entry says. */
const reaching = (city, wonders, game) => wonders.filter(({ entry, source }) => !(entry.continentOnly || entry.grants !== undefined) ||
    sameContinent(city, source.city(), game));
exports.reaching = reaching;
/** The rows of the tables that reach beyond their own city, so that a city's own buildings are not all looked through. */
const givers = exports.allBuildings.filter(({ grants }) => grants !== undefined);
/** The Wonder `player` has of `entry`'s, if it stands and still does something. */
const playerHas = (player, entry, game) => {
    var _a;
    return (0, exports.isObsolete)(entry, player, game)
        ? null
        : (_a = game.cityImprovements
            .getByType(entry.building, false)
            .find((building) => building.city().player() === player)) !== null && _a !== void 0 ? _a : null;
};
exports.playerHas = playerHas;
/** Every building doing something for `city`: its own, then those its player's Wonders give it. */
const activeBuildings = (city, game) => {
    const active = activeIn(city, game);
    givers.forEach((giver) => {
        if (active.some(({ entry }) => entry.building === giver.grants)) {
            return;
        }
        const source = (0, exports.playerHas)(city.player(), giver, game);
        if (source !== null && sameContinent(city, source.city(), game)) {
            active.push({
                entry: (0, exports.buildingEntry)(giver.grants),
                source,
                given: true,
            });
        }
    });
    return active;
};
exports.activeBuildings = activeBuildings;
/** Whether `city` has a working `Building`, its own or one a Wonder gives it. */
const hasActive = (city, Building, game) => (0, exports.activeBuildings)(city, game).some(({ entry }) => entry.building === Building);
exports.hasActive = hasActive;
/** What the buildings working for a city add up to in one of their numbers. */
const sumOf = (active, key) => active.reduce((total, { entry }) => { var _a; return total + ((_a = entry[key]) !== null && _a !== void 0 ? _a : 0); }, 0);
exports.sumOf = sumOf;
//# sourceMappingURL=buildings.js.map