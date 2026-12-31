"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tellOfTiles = exports.drawBorders = exports.releaseLostTiles = exports.reveal = exports.claims = exports.claimedFrom = exports.cultureOf = exports.nextExpansion = exports.borderLevel = exports.OCEAN_RANK = exports.HIGHEST_LEVEL = exports.BORDER_FACTOR = exports.FIRST_EXPANSION = void 0;
const Terrains_1 = require("../../world/Terrains");
const TileReassigned_1 = require("@civ-clone/core-city/Rules/TileReassigned");
const civ1Distance_1 = require("../../world/lib/civ1Distance");
const CultureStore_1 = require("@civ-clone/base-yield-culture/CultureStore");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/** What a city's borders first grow at, and how many times more each time after. */
exports.FIRST_EXPANSION = 10;
exports.BORDER_FACTOR = 10;
exports.HIGHEST_LEVEL = 5;
/** Ocean is only ever claimed this near a city. */
exports.OCEAN_RANK = 2;
/** How many times the borders of a city with `culture` have grown. */
const borderLevel = (culture) => {
    let level = 0, next = exports.FIRST_EXPANSION;
    while (level < exports.HIGHEST_LEVEL && culture >= next) {
        level++;
        next *= exports.BORDER_FACTOR;
    }
    return level;
};
exports.borderLevel = borderLevel;
/** What a city with `culture` needs for its borders to grow again, or `null` when they never will. */
const nextExpansion = (culture) => {
    const level = (0, exports.borderLevel)(culture);
    return level === exports.HIGHEST_LEVEL
        ? null
        : exports.FIRST_EXPANSION * exports.BORDER_FACTOR ** level;
};
exports.nextExpansion = nextExpansion;
const cultureOf = (city, game) => { var _a, _b; return (_b = (_a = game.extension(CultureStore_1.cultureStores).getByCity(city)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0; };
exports.cultureOf = cultureOf;
// What the last ring takes in that the others' sum would leave out, as steps along the longer axis and the shorter.
const alsoInLastRing = ['5,4', '6,2'];
/** Which of the rings round `centre` a tile is in, from 1. */
const ringOf = (centre, tile) => alsoInLastRing.includes(String((0, civ1Distance_1.stepsBetween)(centre, tile)))
    ? exports.HIGHEST_LEVEL + 1
    : (0, civ1Distance_1.civ1Distance)(centre, tile);
const rings = new WeakMap();
/** The tiles as many rings from `centre` as a city whose borders have grown `level` times claims, each with its ring. */
const claimedFrom = (centre, level) => {
    var _a;
    const known = (_a = rings.get(centre)) !== null && _a !== void 0 ? _a : new Map();
    rings.set(centre, known);
    if (!known.has(level)) {
        known.set(level, centre
            .getSurroundingArea(level + 1)
            .entries()
            .map((tile) => [tile, ringOf(centre, tile)])
            .filter(([, rank]) => rank <= level + 1));
    }
    return known.get(level);
};
exports.claimedFrom = claimedFrom;
const beats = (claim, other) => claim.rank !== other.rank
    ? claim.rank < other.rank
    : claim.culture !== other.culture
        ? claim.culture > other.culture
        : claim.order < other.order;
/**
 * Which city each tile belongs to: the one it is fewest rings from, then the one with more culture, then the older. A
 *  tile nobody claims between two of one civilization's, across it from corner to corner, is theirs too.
 */
const claims = (game, founded) => {
    const best = new Map();
    // The registry has them in the order they were founded: but for one just `founded`, which may not be there yet.
    [
        ...new Set([
            ...game.cities.filter((city) => !city.destroyed()),
            ...(founded === undefined ? [] : [founded]),
        ]),
    ].forEach((city, order) => {
        const culture = (0, exports.cultureOf)(city, game);
        (0, exports.claimedFrom)(city.tile(), (0, exports.borderLevel)(culture)).forEach(([tile, rank]) => {
            if (rank > exports.OCEAN_RANK && tile.terrain() instanceof Terrains_1.Ocean) {
                return;
            }
            const claim = { city, culture, order, rank }, other = best.get(tile);
            if (other === undefined || beats(claim, other)) {
                best.set(tile, claim);
            }
        });
    });
    const owned = new Map([...best].map(([tile, { city }]) => [tile, city])), filled = new Map();
    owned.forEach((city, tile) => {
        const [across, beyond] = [
            [tile.neighbour('se'), 'se'],
            [tile.neighbour('sw'), 'sw'],
        ];
        [across, beyond].forEach(([gap, direction]) => {
            var _a;
            if (gap === null ||
                owned.has(gap) ||
                filled.has(gap) ||
                gap.terrain() instanceof Terrains_1.Ocean) {
                return;
            }
            const opposite = gap.neighbour(direction);
            if (opposite !== null &&
                ((_a = owned.get(opposite)) === null || _a === void 0 ? void 0 : _a.player()) === city.player()) {
                filled.set(gap, city);
            }
        });
    });
    filled.forEach((city, tile) => owned.set(tile, city));
    return owned;
};
exports.claims = claims;
/** `player` sees `tiles`, and those beside them. */
const reveal = ({ playerWorlds }, player, tiles) => playerWorlds
    .filter((playerWorld) => playerWorld.player() === player)
    .forEach((playerWorld) => {
    const unseen = [
        ...new Set(tiles.flatMap((tile) => [tile, ...tile.getNeighbours()])),
    ].filter((tile) => !playerWorld.includes(tile));
    if (unseen.length > 0) {
        playerWorld.register(...unseen);
    }
});
exports.reveal = reveal;
/** No city goes on working a tile that is no longer its player's: it chooses another. */
const releaseLostTiles = (game) => {
    const owners = game.extension(TileOwner_1.tileOwners);
    game.workedTiles
        .filter((workedTile) => workedTile.tile() !== workedTile.city().tile() &&
        owners.ownerOf(workedTile.tile()) !== workedTile.city().player())
        .forEach((workedTile) => {
        game.workedTiles.unregister(workedTile);
        game.rules.process(TileReassigned_1.default, workedTile.city(), workedTile.tile());
    });
};
exports.releaseLostTiles = releaseLostTiles;
/** Works out every border again, and has what changed take effect. */
const drawBorders = (game, founded) => {
    const owners = game.extension(TileOwner_1.tileOwners), wanted = (0, exports.claims)(game, founded), gained = new Map();
    owners
        .filter((holding) => wanted.get(holding.tile()) !== holding.city())
        .forEach((holding) => owners.unregister(holding));
    wanted.forEach((city, tile) => {
        var _a;
        if (owners.cityOf(tile) !== null) {
            return;
        }
        owners.claim(tile, city);
        gained.set(city.player(), [...((_a = gained.get(city.player())) !== null && _a !== void 0 ? _a : []), tile]);
    });
    gained.forEach((tiles, player) => (0, exports.reveal)(game, player, tiles));
    (0, exports.releaseLostTiles)(game);
};
exports.drawBorders = drawBorders;
/** A city that changed hands took its tiles with it, which changes none of what is held: so they are told of again. */
const tellOfTiles = (city, game) => game
    .extension(TileOwner_1.tileOwners)
    .tilesOf(city)
    .forEach((tile) => {
    game.engine.emit('territory:changed', tile);
});
exports.tellOfTiles = tellOfTiles;
exports.default = exports.drawBorders;
//# sourceMappingURL=borders.js.map