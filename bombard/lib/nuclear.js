"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isStopped = exports.stoppedChance = exports.nuclearTargets = exports.isNuclearTarget = exports.nuclearRange = exports.nuclearWeaponsAllowed = void 0;
const buildings_1 = require("../../city-improvement/lib/buildings");
const sight_1 = require("./sight");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const wonderHistory_1 = require("../../wonder/lib/wonderHistory");
const enemies_1 = require("./enemies");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const steps_1 = require("../../unit/lib/steps");
const unitTable_1 = require("../../unit/unitTable");
const defences = buildings_1.allBuildings.filter(({ missileDefencePercent }) => missileDefencePercent !== undefined), allowing = buildings_1.allBuildings.filter(({ nuclearWeapons }) => nuclearWeapons);
/** Whether anybody in the world has ever built what lets everybody make nuclear weapons, even if it is lost since. */
const nuclearWeaponsAllowed = ({ cityImprovements, wonders, }) => allowing.some(({ building }) => (0, wonderHistory_1.everBuilt)(building, wonders, cityImprovements));
exports.nuclearWeaponsAllowed = nuclearWeaponsAllowed;
/** How far `unit`'s warhead reaches, in tiles: 0 for a unit without one. */
const nuclearRange = (unit) => { var _a, _b; return (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.nuclearRange) !== null && _b !== void 0 ? _b : 0; };
exports.nuclearRange = nuclearRange;
/**
 * Whether `unit` may be sent at `tile`: within its reach, at a city its player knows of or units it can see, of somebody
 *  it is at war with.
 */
const isNuclearTarget = (unit, tile, game) => {
    const player = unit.player();
    if (tile === unit.tile() ||
        (0, steps_1.default)(unit.tile(), tile) > (0, exports.nuclearRange)(unit)) {
        return false;
    }
    const city = game.cities.getByTile(tile);
    if (city !== null) {
        return ((0, enemies_1.default)(player, city.player(), game) &&
            game.playerWorlds.getByPlayer(player).includes(tile));
    }
    return (game.units
        .getByTile(tile)
        .some((other) => !other.destroyed() &&
        (0, enemies_1.default)(player, other.player(), game) &&
        (0, seen_1.isSeenBy)(other, player, game.rules)) && (0, sight_1.canSee)(player, tile, game));
};
exports.isNuclearTarget = isNuclearTarget;
/** Everywhere `unit` may be sent now. */
const nuclearTargets = (unit, game) => (0, exports.nuclearRange)(unit) === 0
    ? []
    : [
        ...new Set([
            ...game.cities
                .filter((city) => !city.destroyed())
                .map((city) => city.tile()),
            ...game.units
                .filter((other) => !other.destroyed())
                .map((other) => other.tile()),
        ]),
    ].filter((tile) => (0, exports.isNuclearTarget)(unit, tile, game));
exports.nuclearTargets = nuclearTargets;
/** How likely a missile sent at `tile` is to be stopped, by the defence of whoever holds it. */
const stoppedChance = (unit, tile, game) => {
    var _a, _b;
    const victim = (_b = (_a = game.cities.getByTile(tile)) === null || _a === void 0 ? void 0 : _a.player()) !== null && _b !== void 0 ? _b : (0, TileOwner_1.holderOf)(tile);
    return victim === null || victim === unit.player()
        ? 0
        : defences.reduce((most, entry) => (0, buildings_1.playerHas)(victim, entry, game) === null
            ? most
            : Math.max(most, entry.missileDefencePercent / 100), 0);
};
exports.stoppedChance = stoppedChance;
// Whether each missile fired was stopped: a missile is used up, so it is asked of once.
const verdicts = new WeakMap();
/** Whether `unit`, a missile sent at `tile`, is stopped: the same answer for every rule that asks. */
const isStopped = (unit, tile, game) => {
    const known = verdicts.get(unit);
    if (known !== undefined) {
        return known;
    }
    const chance = (0, exports.stoppedChance)(unit, tile, game), stopped = chance > 0 && game.rng() < chance;
    verdicts.set(unit, stopped);
    return stopped;
};
exports.isStopped = isStopped;
//# sourceMappingURL=nuclear.js.map