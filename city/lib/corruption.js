"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.lostOf = exports.lossesOf = exports.lossOf = exports.optimalCitiesFor = void 0;
const buildings_1 = require("../../city-improvement/lib/buildings");
const civ1Distance_1 = require("../../world/lib/civ1Distance");
const governmentOf_1 = require("../../government/lib/governmentOf");
const hasCivilizationTrait_1 = require("../../civilization/lib/hasCivilizationTrait");
const isHuman_1 = require("../../difficulty/isHuman");
const level_1 = require("../../difficulty/level");
const network_1 = require("../../resources/lib/network");
const worldSize_1 = require("../../world/lib/worldSize");
const NOTHING = { corruption: 0, waste: 0 }, EVERYTHING = { corruption: 1, waste: 1 }, 
/** The Palace, and the small Wonders that work as another. */
centres = buildings_1.allBuildings.filter(({ centre }) => centre), [palace] = centres;
/** The share of the world size's optimal number of cities a computer player is given on top, by level. */
const computerShare = [0, 0, 0, 1 / 8, 1 / 4, 1 / 2, 1 / 2, 1 / 2];
const empireOf = (player, game) => {
    var _a, _b, _c, _d, _e;
    const cities = game.cities
        .getByPlayer(player)
        .filter((city) => !city.destroyed()), entry = (0, governmentOf_1.default)(player, game), communal = entry.corruption === 'communal', capital = (_b = (_a = (0, buildings_1.playerHas)(player, palace, game)) === null || _a === void 0 ? void 0 : _a.city()) !== null && _b !== void 0 ? _b : null, others = centres
        .slice(1)
        .map((centre) => { var _a; return (_a = (0, buildings_1.playerHas)(player, centre, game)) === null || _a === void 0 ? void 0 : _a.city(); })
        .filter((city) => city !== undefined), base = (0, worldSize_1.default)((_d = (_c = cities[0]) === null || _c === void 0 ? void 0 : _c.tile().map()) !== null && _d !== void 0 ? _d : null).optimalCities, from = (_e = (capital !== null && capital !== void 0 ? capital : cities[0])) === null || _e === void 0 ? void 0 : _e.tile(), distance = new Map(cities.map((city) => [city, (0, civ1Distance_1.default)(from, city.tile())])), bonus = {
        minimal: Math.floor(base / 8),
        nuisance: Math.floor(base / 8),
        problematic: Math.floor(base / 16),
        communal: 2 * base,
        rampant: 0,
        catastrophic: 0,
    }[entry.corruption], level = (0, level_1.levelOf)(game.difficulty), { optimalCities } = (0, level_1.levelNumbers)(game.difficulty);
    return {
        // The registry has them in the order they were founded, which the sort keeps.
        ranked: [...cities].sort((a, b) => distance.get(a) - distance.get(b)),
        capital,
        centreTiles: [...(capital === null ? [] : [capital]), ...others].map((city) => city.tile()),
        base,
        optimal: Math.max(1, Math.floor((optimalCities *
            (base +
                Math.floor((3 * others.length * base) / (communal ? 1 : 8)) +
                ((0, hasCivilizationTrait_1.hasCivilizationTrait)(player, 'commercial')
                    ? Math.floor(base / 4)
                    : 0) +
                bonus +
                ((0, isHuman_1.default)(player, game.clients)
                    ? 0
                    : Math.floor(base *
                        computerShare[Math.min(level, computerShare.length - 1)])))) /
            100)),
    };
};
const empires = new WeakMap();
// Every city asks this each time its yields are worked out, so what is the same for them all is kept until something it
//  is worked out from changes.
const knownEmpire = (player, game) => {
    var _a, _b;
    const known = (_a = empires.get(game)) !== null && _a !== void 0 ? _a : new Map(), state = [
        (_b = (0, buildings_1.playerHas)(player, palace, game)) === null || _b === void 0 ? void 0 : _b.city().id(),
        game.turn.value(),
        game.cities.getByPlayer(player).length,
        game.cities.length,
        game.cityImprovements.length,
        (0, governmentOf_1.default)(player, game).government.name,
        (0, level_1.levelOf)(game.difficulty),
    ].join(), current = known.get(player);
    if ((current === null || current === void 0 ? void 0 : current[0]) === state) {
        return current[1];
    }
    const empire = empireOf(player, game);
    known.set(player, [state, empire]);
    empires.set(game, known);
    return empire;
};
/** How many cities `player` can have before corruption grows faster. */
const optimalCitiesFor = (player, game) => knownEmpire(player, game).optimal;
exports.optimalCitiesFor = optimalCitiesFor;
/** What a city loses, from the numbers it depends on. Kept apart so it can be checked against worked examples. */
const lossOf = ({ distance, furthest, rank, optimal, helpers, limit, }) => {
    const distancePart = (Math.min(distance, furthest) * Math.pow(0.5, helpers)) / furthest, rankPart = rank < optimal
        ? rank / (2 * optimal)
        : (2 * rank - optimal) / (2 * optimal);
    return Math.min(limit, distancePart + rankPart);
};
exports.lossOf = lossOf;
/**
 * What `city` loses of its commerce and shields: more the further it is from the Palace (or a small Wonder that works as
 *  one), and the more of the player's cities are nearer the capital than it. Communism shares it equally instead.
 *  A city celebrating wastes fewer shields, but loses as much commerce.
 */
const lossesOf = (city, celebrating, game) => {
    const player = city.player(), { corruption } = (0, governmentOf_1.default)(player, game);
    if (corruption === 'catastrophic') {
        return EVERYTHING;
    }
    const { base, capital, centreTiles, optimal, ranked } = knownEmpire(player, game);
    if (city === capital) {
        return NOTHING;
    }
    const active = (0, buildings_1.activeBuildings)(city, game), helpers = active.filter(({ entry }) => entry.lessCorruption).length, isCentre = active.some(({ entry }) => entry.centre), map = city.tile().map(), furthest = Math.sqrt((map.width() * map.height()) / 2), communal = corruption === 'communal', connected = capital !== null && (0, network_1.default)(game).groupOf(city).cities.has(capital), distance = (communal
        ? furthest / 4
        : centreTiles.length === 0
            ? furthest
            : Math.min(...centreTiles.map((tile) => (0, civ1Distance_1.default)(tile, city.tile())))) *
        (corruption === 'rampant' ? 1.5 : corruption === 'minimal' ? 0.75 : 1) *
        (connected ? 1 : 1.25), terms = {
        distance,
        furthest,
        rank: communal
            ? Math.floor(ranked.length / 2)
            : Math.max(0, ranked.indexOf(city)),
        optimal: optimal + (helpers * base) / 4,
        helpers,
        limit: Math.max(0, 0.9 - 0.1 * helpers - (isCentre ? 0.7 : 0)),
    }, lost = (0, exports.lossOf)(terms);
    return {
        corruption: lost,
        waste: celebrating
            ? (0, exports.lossOf)({
                ...terms,
                distance: Math.min(distance, furthest) / 2,
                optimal: terms.optimal + base / 4,
            })
            : lost,
    };
};
exports.lossesOf = lossesOf;
/** How much of `made` is lost, `loss` of it, to the nearest whole one. At least 1 is always kept. */
const lostOf = (made, loss) => loss >= 1 ? made : Math.max(0, Math.min(Math.round(made * loss), made - 1));
exports.lostOf = lostOf;
exports.default = exports.lossesOf;
//# sourceMappingURL=corruption.js.map