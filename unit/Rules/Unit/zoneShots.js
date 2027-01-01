"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.zoneShots = void 0;
const Types_1 = require("../../Types");
const Actions_1 = require("../../Actions");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TileImprovements_1 = require("../../../world/TileImprovements");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const buildings_1 = require("../../../city-improvement/lib/buildings");
const countedEachTurn_1 = require("@civ-clone/base-unit-orders/countedEachTurn");
const strength_1 = require("./strength");
const enemies_1 = require("../../../bombard/lib/enemies");
const sleepAboard_1 = require("@civ-clone/base-unit-orders/sleepAboard");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const rounds_1 = require("../../lib/rounds");
const abilities_1 = require("../../lib/abilities");
const unitTable_1 = require("../../unitTable");
/** How often each unit, and each city's guns, have fired on somebody passing this turn. */
exports.zoneShots = (0, countedEachTurn_1.countedEachTurn)('civ3-unit:zone-shots');
/**
 * A unit with a zone of control, or in a Fortress, fires on an enemy that goes from one tile next to it to another: once
 *  a turn, for a hit point, and never the last. A city with a Coastal Fortress does the same to ships.
 */
const getRules = (game) => {
    const controls = (unit) => 
    // Not from a ship's hold.
    !(0, sleepAboard_1.isLandUnitAtSea)(unit) &&
        ((0, abilities_1.default)(unit, 'controlsZone', game) ||
            (unit instanceof Types_1.Land &&
                unit.attack().value() > 0 &&
                game.tileImprovements
                    .getByTile(unit.tile())
                    .some((improvement) => improvement instanceof TileImprovements_1.Fortress))), 
    // What `unit` fires on `at` with: as it attacks, or with its guns if it can't, or from land to sea or back.
    shot = (unit, at) => {
        var _a, _b;
        const { range = 0, strength = 0 } = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.bombard) !== null && _b !== void 0 ? _b : {}, guns = range > 0 ? strength : 0;
        return unit instanceof Types_1.Naval === at instanceof Types_1.Naval
            ? unit.attack().value() || guns
            : guns;
    }, cityShot = (city) => (0, buildings_1.activeBuildings)(city, game).reduce((most, { entry }) => { var _a; return Math.max(most, (_a = entry.navalDefence) !== null && _a !== void 0 ? _a : 0); }, 0), 
    // Whether `unit`, fired on with `strength` where it is, is hit.
    hits = (strength, unit, by) => game.rng() <
        (0, rounds_1.roundChance)(strength, unit.defence().value() *
            (1 +
                (0, strength_1.defenceBonuses)(unit, by, game).reduce((total, [, percent]) => total + percent, 0) /
                    100)), 
    // Fires, once a turn, and says if it `hit`.
    fire = (by, unit, strength, hit) => {
        if (unit.hitPoints()[0] <= 1) {
            return;
        }
        exports.zoneShots.add(by, game);
        if (hits(strength, unit, by instanceof Unit_1.default ? by : null)) {
            unit.setDamage(unit.damage() + 1);
            hit();
        }
    };
    return [
        new Moved_1.default('civ3-unit:unit/moved/zone-shots', new Criterion_1.default((unit, action) => (unit instanceof Types_1.Land || unit instanceof Types_1.Naval) &&
            !unit.destroyed() &&
            // Nor at one in a ship's hold as it sails by.
            !(0, sleepAboard_1.isLandUnitAtSea)(unit) &&
            (action instanceof Actions_1.Move || action instanceof Actions_1.SneakMove) &&
            action.from() !== action.to()), new Effect_1.default((unit, action) => {
            const beside = new Set(action.from().getNeighbours()), passed = action
                .to()
                .getNeighbours()
                .filter((tile) => beside.has(tile)), mayFire = (by) => (0, enemies_1.default)(by.player(), unit.player(), game) &&
                exports.zoneShots.of(by, game) === 0 &&
                // Nobody fires on a submarine they don't see.
                (0, seen_1.isSeenBy)(unit, by.player(), game.rules);
            passed
                .flatMap((tile) => game.units.getByTile(tile))
                .filter((other) => mayFire(other) && controls(other) && shot(other, unit) > 0)
                .forEach((other) => fire(other, unit, shot(other, unit), () => game.engine.emit('unit:zone-shot', other, unit)));
            if (!(unit instanceof Types_1.Naval)) {
                return;
            }
            passed
                .map((tile) => game.cities.getByTile(tile))
                .filter((city) => city !== null && mayFire(city) && cityShot(city) > 0)
                .forEach((city) => fire(city, unit, cityShot(city), () => game.engine.emit('city:zone-shot', city, unit)));
        }), new Description_1.default(...unitTable_1.unitTable
            .filter(({ abilities }) => abilities === null || abilities === void 0 ? void 0 : abilities.includes('controlsZone'))
            .map(({ unit }) => ({
            type: 'zone_shot',
            subject: unit,
            by: 'unit',
        })), { type: 'zone_shot', subject: TileImprovements_1.Fortress, by: 'fortress' }, ...buildings_1.allBuildings
            .filter(({ navalDefence }) => navalDefence !== undefined)
            .map(({ building }) => ({
            type: 'zone_shot',
            subject: building,
            by: 'guns',
        })))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=zoneShots.js.map