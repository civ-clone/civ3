"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.strike = exports.wasShotAt = void 0;
const Defeated_1 = require("@civ-clone/core-unit/Rules/Defeated");
const UnitImprovements_1 = require("../../unit/UnitImprovements");
const Pillaged_1 = require("@civ-clone/core-tile-improvement/Rules/Pillaged");
const targets_1 = require("./targets");
const craters_1 = require("./craters");
const stealth_1 = require("./stealth");
const PrecisionStrike_1 = require("../PrecisionStrike");
const precision_1 = require("./precision");
const unitTable_1 = require("../../unit/unitTable");
/** The improvements that were lost to a shot, and not to anybody standing there. */
const shotAt = new WeakSet();
const wasShotAt = (improvement) => shotAt.has(improvement);
exports.wasShotAt = wasShotAt;
/** What a hit on `target` by `unit` does. */
const hit = (unit, target, action, game) => {
    if (target.kind === 'unit') {
        const [left] = target.unit.hitPoints();
        if (left <= 1) {
            game.rules.process(Defeated_1.default, target.unit, unit, action);
            return;
        }
        target.unit.setDamage(target.unit.damage() + 1);
        // Out in the open it is shaken out of where it had dug in.
        if (game.cities.getByTile(target.unit.tile()) === null) {
            game.unitImprovements
                .getByUnit(target.unit)
                .filter((improvement) => improvement instanceof UnitImprovements_1.Fortified)
                .forEach((improvement) => game.unitImprovements.unregister(improvement));
        }
        return;
    }
    if (target.kind === 'citizen') {
        game.cityGrowth.getByCity(target.city).shrink();
        return;
    }
    if (target.kind === 'building') {
        target.building.destroy();
        return;
    }
    shotAt.add(target.improvement);
    game.rules.process(Pillaged_1.default, target.improvement.tile(), target.improvement);
};
/** Fires each of `unit`'s shots at `tile`, and returns what was hit. */
const strike = (unit, tile, action, game) => {
    const { strength, rate } = (0, unitTable_1.unitEntry)(unit).bombard, struck = [], picked = (0, stealth_1.aimOf)(unit), 
    // One picked out of a stack takes every shot for as long as it stands.
    aim = picked !== null
        ? () => picked.destroyed()
            ? []
            : [
                [
                    {
                        kind: 'unit',
                        unit: picked,
                        defence: (0, targets_1.defenceAgainst)(unit, picked, game),
                    },
                ],
            ]
        : action instanceof PrecisionStrike_1.default
            ? precision_1.precisionTargetsOn
            : targets_1.targetsOn, pick = (from) => from[Math.floor(game.rng() * from.length)];
    for (let shot = 0; shot < rate; shot++) {
        const kinds = aim(unit, tile, game);
        if (kinds.length === 0) {
            break;
        }
        const target = pick(pick(kinds));
        if (game.rng() < (0, targets_1.hitChance)(strength, target.defence)) {
            hit(unit, target, action, game);
            struck.push(target);
        }
    }
    (0, craters_1.leaveCrater)(unit, tile, struck, game);
    return struck;
};
exports.strike = strike;
exports.default = exports.strike;
//# sourceMappingURL=strike.js.map