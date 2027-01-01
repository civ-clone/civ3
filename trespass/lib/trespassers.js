"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toldToLeave = exports.isArmed = exports.trespassersSeen = exports.trespassersOn = exports.trespassersByHolder = exports.needsLeave = void 0;
const Types_1 = require("../../unit/Types");
const standing_1 = require("../../diplomacy/lib/standing");
const Units_1 = require("../../unit/Units");
const sight_1 = require("../../bombard/lib/sight");
const ToldToLeave_1 = require("../Records/ToldToLeave");
const nationality_1 = require("../../unit/lib/nationality");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const military_1 = require("../../mobilisation/lib/military");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const letsThrough_1 = require("@civ-clone/base-deal-term-right-of-passage/letsThrough");
/** Whether `player`'s units are on `holder`'s land without leave: the two know each other, aren't at war, and agreed nothing. */
const needsLeave = (holder, player, game) => {
    const dependencies = {
        interactionRegistry: game.interactions,
    };
    return (holder !== player &&
        !(0, isBarbarian_1.default)(holder) &&
        !(0, isBarbarian_1.default)(player) &&
        (0, standing_1.haveMet)(dependencies, holder, player) &&
        !(0, standing_1.atWar)(dependencies, holder, player) &&
        !(0, letsThrough_1.default)(game, holder, player));
};
exports.needsLeave = needsLeave;
/**
 * `player`'s units on the land or the waters of each who hasn't let them through. Those aboard go with their ship, aircraft
 *  overhead are nobody's business, nobody can say whose a Privateer is, and a submarine is found before it's spoken of.
 */
const trespassersByHolder = (player, game) => {
    const found = new Map();
    game.units.getByPlayer(player).forEach((unit) => {
        var _a;
        const holder = unit.destroyed() ? null : (0, TileOwner_1.holderOf)(unit.tile());
        if (holder === null ||
            holder === player ||
            !(unit instanceof Types_1.Land || unit instanceof Types_1.Naval) ||
            (0, nationality_1.hidesNationality)(unit) ||
            !(0, seen_1.isSeenBy)(unit, holder, game.rules) ||
            game.transports.hasUnit(unit)) {
            return;
        }
        found.set(holder, [...((_a = found.get(holder)) !== null && _a !== void 0 ? _a : []), unit]);
    });
    [...found.keys()]
        .filter((holder) => !(0, exports.needsLeave)(holder, player, game))
        .forEach((holder) => found.delete(holder));
    return found;
};
exports.trespassersByHolder = trespassersByHolder;
const trespassersOn = (holder, player, game) => { var _a; return (_a = (0, exports.trespassersByHolder)(player, game).get(holder)) !== null && _a !== void 0 ? _a : []; };
exports.trespassersOn = trespassersOn;
/** Those of them `holder` has in sight, which are all it can know of. */
const trespassersSeen = (holder, player, game) => (0, exports.trespassersOn)(holder, player, game).filter((unit) => (0, sight_1.canSee)(holder, unit.tile(), game));
exports.trespassersSeen = trespassersSeen;
/** Whether `unit`, or anybody it carries, could fight: an army by who is in it. */
const isArmed = (unit, game) => (0, military_1.isFightingUnit)(unit.sourceClass()) ||
    (unit instanceof Units_1.ArmyUnit && unit.attack().value() > 0) ||
    game.transports
        .getByTransport(unit)
        .some((manifest) => (0, exports.isArmed)(manifest.unit(), game));
exports.isArmed = isArmed;
const toldToLeave = (holder, player, { interactions }) => {
    var _a;
    return (_a = interactions
        .getByPlayers(holder, player)
        .find((interaction) => interaction instanceof ToldToLeave_1.default && interaction.holder() === holder)) !== null && _a !== void 0 ? _a : null;
};
exports.toldToLeave = toldToLeave;
//# sourceMappingURL=trespassers.js.map