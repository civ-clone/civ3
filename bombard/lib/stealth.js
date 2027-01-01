"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiming = exports.aimOf = exports.pickTarget = exports.stealthTargets = void 0;
const Units_1 = require("../../unit/Units");
const Types_1 = require("../../unit/Types");
const targets_1 = require("./targets");
const enemies_1 = require("./enemies");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const unitTable_1 = require("../../unit/unitTable");
/** Who an aircraft with a stealth attack can't pick, as the original's rules list them. */
const unpickedFromTheAir = [
    Units_1.Carrack,
    Units_1.ChasquiScout,
    Units_1.Conquistador,
    Units_1.Dromon,
    Units_1.F15,
    Units_1.Guerrilla,
    Units_1.Impi,
    Units_1.Infantry,
    Units_1.JavelinThrower,
    Units_1.Legionary,
    Units_1.MechanizedInfantry,
    Units_1.MilitaryLeader,
    Units_1.Musketeer,
    Units_1.NuclearSubmarine,
    Units_1.NumidianMercenary,
    Units_1.Rifleman,
    Units_1.Samurai,
    Units_1.ScientificLeader,
    Units_1.TowInfantry,
];
/** Whether `by` may pick `target` out of those it's with: a submarine any ship, an aircraft all but those listed. */
const mayPick = (by, target, inCity) => by instanceof Types_1.Air
    ? !unpickedFromTheAir.includes(target.sourceClass()) &&
        (0, targets_1.canHurt)(by, target, inCity)
    : target instanceof Types_1.Naval;
/**
 * Whom `unit` can pick out of a stack on `tile` to attack, one of each type: the one that stands up to it least. None
 *  unless it has a stealth attack and sees more than one enemy there, as there is nothing to pick from otherwise.
 */
const stealthTargets = (unit, tile, game) => {
    var _a, _b;
    if (!((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.abilities) === null || _b === void 0 ? void 0 : _b.includes('stealthAttack'))) {
        return [];
    }
    const inCity = game.cities.getByTile(tile) !== null;
    const seen = game.units.getByTile(tile).filter((other) => !other.destroyed() &&
        (0, enemies_1.default)(unit.player(), other.player(), game) &&
        // Those aboard a ship at sea go down with it, and aren't there to be picked.
        (inCity || !game.transports.hasUnit(other)) &&
        (0, seen_1.isSeenBy)(other, unit.player(), game.rules));
    if (seen.length < 2) {
        return [];
    }
    const standing = (target) => (0, targets_1.defenceAgainst)(unit, target, game) * target.hitPoints()[0], weakest = new Map();
    seen
        .filter((other) => mayPick(unit, other, inCity))
        .forEach((other) => {
        const Type = other.sourceClass(), best = weakest.get(Type);
        if (best === undefined || standing(other) < standing(best)) {
            weakest.set(Type, other);
        }
    });
    return [...weakest.values()];
};
exports.stealthTargets = stealthTargets;
/** The one of `targets` whose type is called `name`, or the first if nobody is named. None if they have gone. */
const pickTarget = (targets, name) => {
    var _a;
    return (_a = (name === undefined
        ? targets[0]
        : targets.find((target) => (0, DataObject_1.typeNameOf)(target.sourceClass()) === name))) !== null && _a !== void 0 ? _a : null;
};
exports.pickTarget = pickTarget;
/** Whom an attack under way was aimed at, by who makes it. */
const aims = new WeakMap();
const aimOf = (unit) => { var _a; return (_a = aims.get(unit)) !== null && _a !== void 0 ? _a : null; };
exports.aimOf = aimOf;
/** Does `attack` with `unit`'s aim on `target`, or nothing without one. */
const aiming = (unit, target, attack) => {
    if (target === null) {
        return;
    }
    aims.set(unit, target);
    try {
        attack();
    }
    finally {
        aims.delete(unit);
    }
};
exports.aiming = aiming;
//# sourceMappingURL=stealth.js.map