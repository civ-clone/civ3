"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bombardTargets = exports.inRange = exports.targetsOn = exports.buildingsAndPeople = exports.defenceAgainst = exports.canHurt = exports.isLethal = exports.hitChance = exports.IMPROVEMENT = exports.BUILDING = exports.CITIZEN = void 0;
const Types_1 = require("../../unit/Types");
const aircraft_1 = require("./aircraft");
const Palace_1 = require("@civ-clone/base-city-improvement-palace/Palace");
const buildingTable_1 = require("../../city-improvement/buildingTable");
const buildings_1 = require("../../city-improvement/lib/buildings");
const strength_1 = require("../../unit/Rules/Unit/strength");
const structures_1 = require("../../structures/lib/structures");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const enemies_1 = require("./enemies");
const action_1 = require("../../unit/Rules/Unit/action");
const sight_1 = require("./sight");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const steps_1 = require("../../unit/lib/steps");
const unitTable_1 = require("../../unit/unitTable");
/** What a citizen, a building and a tile improvement stand up to bombardment with. */
exports.CITIZEN = 16;
exports.BUILDING = 16;
exports.IMPROVEMENT = 16;
/** How likely a shot of `strength` is to hit what stands up to it with `defence`. */
const hitChance = (strength, defence) => strength <= 0 ? 0 : strength / (strength + Math.max(0, defence));
exports.hitChance = hitChance;
/** Whether `by` can take the last hit point of `target`. */
const isLethal = (by, target) => {
    var _a, _b, _c;
    return (_c = (_b = (_a = (0, unitTable_1.unitEntry)(by)) === null || _a === void 0 ? void 0 : _a.abilities) === null || _b === void 0 ? void 0 : _b.includes(target instanceof Types_1.Naval ? 'lethalToSea' : 'lethalToLand')) !== null && _c !== void 0 ? _c : false;
};
exports.isLethal = isLethal;
/** Whether a shot from `by` can hurt `target`, which one with a hit point left is spared from most. */
const canHurt = (by, target, inCity) => {
    if (target.destroyed() || (target instanceof Types_1.Air && !(0, exports.isLethal)(by, target))) {
        return false;
    }
    // Guns on land don't reach what is in a city's harbour or on its runway.
    if (inCity &&
        !(0, aircraft_1.isShip)(by) &&
        !(0, aircraft_1.isAircraft)(by) &&
        (target instanceof Types_1.Naval || target instanceof Types_1.Air)) {
        return false;
    }
    return target.hitPoints()[0] > 1 || (0, exports.isLethal)(by, target);
};
exports.canHurt = canHurt;
/**
 * What `target` stands up to `by`'s shots with: its defence with all that helps it, but that a city's own works against
 *  bombardment count for a number of their own rather than for the percentage they add to a battle.
 */
const defenceAgainst = (by, target, game) => {
    const city = game.cities.getByTile(target.tile()), works = (city === null ? [] : (0, buildings_1.activeBuildings)(city, game)).filter(({ entry }) => entry.bombardDefence !== undefined || entry.navalDefence !== undefined), percent = (0, strength_1.defenceBonuses)(target, by, game)
        .filter(([name]) => !works.some(({ entry }) => entry.building.name === name))
        .reduce((total, [, bonus]) => total + bonus, 0), size = city === null ? 0 : game.cityGrowth.getByCity(city).size();
    return (target.defence().value() * (1 + percent / 100) +
        ((0, aircraft_1.isAircraft)(by)
            ? 0
            : works
                .filter(({ entry }) => !entry.townOnly || size <= 6)
                .reduce((total, { entry }) => {
                var _a;
                return total +
                    ((_a = ((0, aircraft_1.isShip)(by) ? entry.navalDefence : entry.bombardDefence)) !== null && _a !== void 0 ? _a : 0);
            }, 0)));
};
exports.defenceAgainst = defenceAgainst;
const plainBuildings = new Set(buildingTable_1.buildingTable.map(({ building }) => building));
/** What a shot at `city` can hit, but for units: its buildings, and its people while it has more than one. */
const buildingsAndPeople = (city, { cityGrowth, cityImprovements, }) => [
    cityImprovements
        .getByCity(city)
        .filter((building) => !(building instanceof Palace_1.default) &&
        plainBuildings.has(building.sourceClass()))
        .map((building) => ({
        kind: 'building',
        building,
        defence: exports.BUILDING,
    })),
    cityGrowth.getByCity(city).size() > 1
        ? [{ kind: 'citizen', city, defence: exports.CITIZEN }]
        : [],
].filter((kind) => kind.length > 0);
exports.buildingsAndPeople = buildingsAndPeople;
/**
 * The kinds of target a shot from `unit` at `tile` is aimed at, one of them picked evenly. None when nothing is left, or
 *  nothing its player sees: not a submarine they haven't found.
 */
const targetsOn = (unit, tile, game) => {
    var _a;
    const { cities, tileImprovements, transports, units } = game, city = cities.getByTile(tile), hurt = units
        .getByTile(tile)
        .filter((other) => (0, enemies_1.default)(unit.player(), other.player(), game) &&
        // Those aboard a ship at sea are hit with it, not by themselves.
        (city !== null || !transports.hasUnit(other)) &&
        (0, exports.canHurt)(unit, other, city !== null) &&
        (0, seen_1.isSeenBy)(other, unit.player(), game.rules))
        .map((other) => ({
        kind: 'unit',
        unit: other,
        defence: (0, exports.defenceAgainst)(unit, other, game),
    }))
        .sort((a, b) => b.defence - a.defence);
    // The one that would defend takes it, of those its player sees.
    if (hurt.length > 0) {
        return [[hurt[0]]];
    }
    if (city !== null) {
        if (!(0, enemies_1.default)(unit.player(), city.player(), game)) {
            return [];
        }
        return (0, exports.buildingsAndPeople)(city, game);
    }
    // A colony and a structure can be in nobody's land, and whose they are counts.
    const holder = (_a = (0, TileOwner_1.holderOf)(tile)) !== null && _a !== void 0 ? _a : (0, structures_1.builderOn)(tile, game);
    // A unit still on the tile that no shot can hurt more doesn't save what it stands on.
    if (holder === null || !(0, enemies_1.default)(unit.player(), holder, game)) {
        return [];
    }
    const improvements = tileImprovements.getByTile(tile), next = action_1.pillageOrder
        .map((Improvement) => improvements.find((improvement) => improvement instanceof Improvement))
        .find((improvement) => improvement !== undefined);
    return next === undefined
        ? []
        : [[{ kind: 'improvement', improvement: next, defence: exports.IMPROVEMENT }]];
};
exports.targetsOn = targetsOn;
/** Whether `tile` is near enough for `unit` to bombard. */
const inRange = (unit, tile) => tile !== unit.tile() && (0, steps_1.default)(unit.tile(), tile) <= (0, aircraft_1.bombardRange)(unit);
exports.inRange = inRange;
/** The tiles `unit` could bombard now: those in reach its player can see, with something there to hit. */
const bombardTargets = (unit, game) => {
    const range = (0, aircraft_1.bombardRange)(unit), targets = range === 0
        ? []
        : unit
            .tile()
            .getSurroundingArea(range)
            .filter((tile) => (0, exports.inRange)(unit, tile) && (0, exports.targetsOn)(unit, tile, game).length > 0);
    if (targets.length === 0) {
        return [];
    }
    // Only now, as it looks at everything the player has.
    const seen = (0, sight_1.default)(unit.player(), game);
    return targets.filter((tile) => seen.has(tile));
};
exports.bombardTargets = bombardTargets;
//# sourceMappingURL=targets.js.map