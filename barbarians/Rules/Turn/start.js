"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.raider = exports.campSites = exports.UPRISING = exports.CAMP_DISTANCE = exports.FIRST_CAMP_TURN = exports.CAMPS_PER_THOUSAND = exports.PARTY_CHANCE = exports.CAMP_CHANCE = void 0;
const Units_1 = require("../../../unit/Units");
const steps_1 = require("../../../unit/lib/steps");
const barbarianPlayer_1 = require("../../lib/barbarianPlayer");
const BarbarianCamp_1 = require("../../BarbarianCamp");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Advances_1 = require("../../../science/Advances");
const Start_1 = require("@civ-clone/core-turn-based-game/Rules/Start");
const Uprising_1 = require("../../Uprising");
const anyoneHas_1 = require("../../lib/anyoneHas");
const era_1 = require("../../../science/lib/era");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const spawnUnits_1 = require("../../lib/spawnUnits");
const terrainTable_1 = require("../../../world/terrainTable");
const worldOf_1 = require("../../lib/worldOf");
/** How likely a camp is to appear each turn for each 1,000 tiles of land, and each camp to send somebody out. */
exports.CAMP_CHANCE = 0.08;
exports.PARTY_CHANCE = 0.1;
/** The most camps there are, for each 1,000 tiles of land. */
exports.CAMPS_PER_THOUSAND = 12;
/** The first turn there are any. */
exports.FIRST_CAMP_TURN = 10;
/** Nearer than this to a city or to another camp, nobody settles. */
exports.CAMP_DISTANCE = 4;
/** How many horsemen each camp sends when the second civilization reaches a new era. */
exports.UPRISING = 8;
const campsIn = (game) => game.tileImprovements.filter((improvement) => improvement instanceof BarbarianCamp_1.BarbarianCamp);
/** Whether somebody of a civilization's stands on or beside `tile`, or it is within their borders. */
const watched = (tile, game) => (0, TileOwner_1.holderOf)(tile) !== null ||
    [tile, ...tile.getNeighbours()].some((near) => game.units.getByTile(near).some((unit) => !(0, isBarbarian_1.default)(unit.player())));
const near = (tile, others) => others.some((other) => (0, steps_1.default)(tile, other.tile()) < exports.CAMP_DISTANCE);
/** Where a camp could stand. */
const campSites = (world, game) => {
    const camps = campsIn(game), cities = game.cities.entries().filter((city) => !city.destroyed());
    return world
        .entries()
        .filter((tile) => {
        var _a;
        return tile.isLand() &&
            ((_a = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _a === void 0 ? void 0 : _a.city) === true &&
            game.goodyHuts.getByTile(tile) === null &&
            !near(tile, camps) &&
            !near(tile, cities) &&
            !watched(tile, game);
    });
};
exports.campSites = campSites;
/** Who comes out of a camp. */
const raider = (game) => (0, anyoneHas_1.default)(game.playerResearch, Advances_1.HorsebackRiding) ? Units_1.Horseman : Units_1.Warrior;
exports.raider = raider;
/** Puts `count` raiders on a camp's tile, or a ship with one aboard beside one on a coast that can't be left by land. */
const send = (camp, count, world, game) => {
    const player = (0, barbarianPlayer_1.default)(game, world), tile = camp.tile(), Raider = (0, exports.raider)(game);
    if (tile.getNeighbours().some((neighbour) => neighbour.isLand())) {
        (0, spawnUnits_1.default)(player, tile, new Array(count).fill(Raider), game.rules);
        return;
    }
    for (const water of tile
        .getNeighbours()
        .filter((neighbour) => game.units.getByTile(neighbour).length === 0)) {
        const [ship] = (0, spawnUnits_1.default)(player, water, [Units_1.Galley], game.rules);
        if (ship !== undefined) {
            (0, spawnUnits_1.default)(player, water, [Raider], game.rules, ship);
            return;
        }
    }
};
/** Whether two civilizations have reached an era that only one, or none, had before `turn`. */
const eraReached = (game) => {
    var _a;
    const eras = (0, civilizations_1.default)(game.playerResearch.map((research) => research.player()), game.rules)
        .map((player) => (0, era_1.eraIndex)(game.playerResearch.getByPlayer(player)))
        .sort((a, b) => b - a);
    return (_a = eras[1]) !== null && _a !== void 0 ? _a : 0;
};
/**
 * Barbarians live in camps on land nobody watches. Each turn another camp may appear, with somebody in it, and each camp
 *  may send somebody out; and all of them do, on horseback, when the second civilization reaches a new era.
 */
const getRules = (game) => {
    return [
        new Start_1.default('civ3-barbarians:turn/start/camps', new Criterion_1.default((turn) => turn.value() >= exports.FIRST_CAMP_TURN), new Effect_1.default(() => {
            const world = (0, worldOf_1.default)(game);
            if (world === null) {
                return;
            }
            const camps = campsIn(game), reached = eraReached(game), [last] = game.extension(Uprising_1.uprisings).entries(), uprising = last !== undefined && reached > last.era();
            if (last === undefined) {
                game.extension(Uprising_1.uprisings).register(new Uprising_1.default(reached));
            }
            else {
                last.set(reached);
            }
            camps.forEach((camp) => {
                if (uprising || game.rng() < exports.PARTY_CHANCE) {
                    send(camp, uprising ? exports.UPRISING : 1, world, game);
                }
            });
            if (uprising && camps.length > 0) {
                game.engine.emit('barbarians:era-uprising', reached);
            }
            const thousands = world.entries().filter((tile) => tile.isLand()).length / 1000;
            if (camps.length >= exports.CAMPS_PER_THOUSAND * thousands ||
                game.rng() >= exports.CAMP_CHANCE * thousands) {
                return;
            }
            const sites = (0, exports.campSites)(world, game);
            if (sites.length === 0) {
                return;
            }
            const site = sites[Math.floor(game.rng() * sites.length)];
            // Nobody camps where nobody may stand.
            if ((0, spawnUnits_1.default)((0, barbarianPlayer_1.default)(game, world), site, [Units_1.Warrior], game.rules)
                .length > 0) {
                new BarbarianCamp_1.BarbarianCamp(site, game.rules);
            }
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=start.js.map