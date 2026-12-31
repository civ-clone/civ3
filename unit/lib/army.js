"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.join = exports.armyFor = exports.joinsArmies = exports.mayHaveAnother = exports.armiesOf = exports.armyStrength = exports.roomIn = exports.memberHitPoints = exports.membersOf = exports.TOGETHER_TRAINED = exports.TOGETHER = exports.CITIES_AN_ARMY = exports.LARGER_ARMY_SIZE = exports.ARMY_SIZE = void 0;
const ArmyMembers_1 = require("../ArmyMembers");
const buildings_1 = require("../../city-improvement/lib/buildings");
const Units_1 = require("../Units");
const Types_1 = require("../Types");
const rank_1 = require("./rank");
const unitTable_1 = require("../unitTable");
/** How many an army holds, and with the Wonder that makes them larger. */
exports.ARMY_SIZE = 3;
exports.LARGER_ARMY_SIZE = 4;
/** How many cities each army takes. */
exports.CITIES_AN_ARMY = 4;
/** What an army's members together add to the one that fights: this part of their sum, and with a Military Academy. */
exports.TOGETHER = 6;
exports.TOGETHER_TRAINED = 4;
const larger = buildings_1.allBuildings.filter(({ largerArmies }) => largerArmies), training = buildings_1.allBuildings.filter(({ makesArmies }) => makesArmies);
const hasAny = (player, entries, game) => entries.some((entry) => (0, buildings_1.playerHas)(player, entry, game) !== null);
/** Who is in `army`: nobody, for any other unit. */
const membersOf = (army, game) => {
    var _a, _b;
    return army instanceof Units_1.ArmyUnit
        ? (_b = (_a = game.extension(ArmyMembers_1.armyMembers).getByArmy(army)) === null || _a === void 0 ? void 0 : _a.entries()) !== null && _b !== void 0 ? _b : []
        : [];
};
exports.membersOf = membersOf;
const memberHitPoints = ({ entry, rank }) => { var _a; return rank_1.rankHitPoints[rank] + ((_a = entry.extraHitPoints) !== null && _a !== void 0 ? _a : 0); };
exports.memberHitPoints = memberHitPoints;
/** How many more `army` has room for. */
const roomIn = (army, game) => (hasAny(army.player(), larger, game) ? exports.LARGER_ARMY_SIZE : exports.ARMY_SIZE) -
    (0, exports.membersOf)(army, game).length;
exports.roomIn = roomIn;
/**
 * The strength an army fights with: that of the best of its members who has more than a hit point left, and a part of what
 *  all of them have together. Its damage falls on the best first, each down to a last hit point before the next steps in, and
 *  once all of them are there the last goes on fighting.
 */
const armyStrength = (army, kind, game) => {
    var _a;
    const members = (0, exports.membersOf)(army, game).sort((a, b) => b.entry[kind] - a.entry[kind]), together = members.reduce((total, { entry }) => total + entry[kind], 0);
    let damage = army.damage();
    const fighting = (_a = members.find((member) => {
        const spare = (0, exports.memberHitPoints)(member) - 1, fit = damage < spare;
        damage -= spare;
        return fit;
    })) !== null && _a !== void 0 ? _a : members[members.length - 1];
    return fighting === undefined
        ? 0
        : fighting.entry[kind] +
            Math.floor(together /
                (hasAny(army.player(), training, game)
                    ? exports.TOGETHER_TRAINED
                    : exports.TOGETHER));
};
exports.armyStrength = armyStrength;
const armiesOf = (player, { units }) => units
    .getByPlayer(player)
    .filter((unit) => unit instanceof Units_1.ArmyUnit);
exports.armiesOf = armiesOf;
/** Whether `player` has the cities for another army. */
const mayHaveAnother = (player, game) => (0, exports.armiesOf)(player, game).length <
    Math.floor(game.cities.getByPlayer(player).filter((city) => !city.destroyed()).length /
        exports.CITIES_AN_ARMY);
exports.mayHaveAnother = mayHaveAnother;
/** Whether `unit` is of a kind that joins armies: what fights on land. */
const joinsArmies = (unit) => {
    var _a, _b;
    return unit instanceof Types_1.Land &&
        !(unit instanceof Units_1.ArmyUnit) &&
        ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.attack) !== null && _b !== void 0 ? _b : 0) > 0;
};
exports.joinsArmies = joinsArmies;
/** The army of its player's, on `tile`, that `unit` would join. */
const armyFor = (unit, tile, game) => {
    var _a;
    return (0, exports.joinsArmies)(unit)
        ? (_a = game.units
            .getByTile(tile)
            .find((other) => other instanceof Units_1.ArmyUnit &&
            other.player() === unit.player() &&
            (0, exports.roomIn)(other, game) > 0)) !== null && _a !== void 0 ? _a : null
        : null;
};
exports.armyFor = armyFor;
/** Makes `unit` a member of `army`, with what damage it has. The army then goes no further this turn than it could. */
const join = (unit, army, game) => {
    const registry = game.extension(ArmyMembers_1.armyMembers), existing = registry.getByArmy(army), members = existing !== null && existing !== void 0 ? existing : new ArmyMembers_1.default(army), damage = army.damage() + unit.damage(), left = Math.min(army.moves().value(), unit.moves().value());
    members.add({ entry: (0, unitTable_1.unitEntry)(unit), rank: (0, rank_1.rankOf)(unit, game) });
    if (existing === null) {
        registry.register(members);
    }
    unit.destroy();
    army.setDamage(damage);
    army.moves().set(left);
};
exports.join = join;
//# sourceMappingURL=army.js.map