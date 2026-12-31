"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Bombard_1 = require("../../../bombard/Bombard");
const steps_1 = require("../../../unit/lib/steps");
const Units_1 = require("../../../unit/Units");
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Defeated_1 = require("@civ-clone/core-unit/Rules/Defeated");
const Destroyed_1 = require("@civ-clone/core-unit/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Types_1 = require("../../../unit/Types");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const veteranPromotionRules_1 = require("@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules");
const chances_1 = require("../../lib/chances");
/** The note, saved with the game, that a unit has made a leader: it never makes another. */
const madeOne = (unit) => (0, StrategyNote_1.generateKey)('civ3-leaders:made', unit);
/**
 * An elite land unit's win over another civilization's sometimes makes a military leader, while its player has no other.
 *  Whether it is elite is asked before the win promotes it.
 */
const getRules = (game) => {
    // Where a leader `winner` made comes forward: beside it, or, for one that fights from a ship, in the nearest city.
    const placeFor = (winner) => {
        var _a;
        return winner.tile().isLand()
            ? winner.tile()
            : (_a = game.cities
                .getByPlayer(winner.player())
                .filter((city) => !city.destroyed())
                .map((city) => city.tile())
                .sort((a, b) => (0, steps_1.default)(a, winner.tile()) - (0, steps_1.default)(b, winner.tile()))[0]) !== null && _a !== void 0 ? _a : null;
    };
    return [
        new Defeated_1.default('civ3-leaders:unit/defeated/military-leader', new Criterion_1.default((loser, winner, action) => winner instanceof Types_1.Land &&
            !(winner instanceof Units_1.ArmyUnit) &&
            !winner.destroyed() &&
            !(0, isBarbarian_1.default)(winner.player()) &&
            !(0, isBarbarian_1.default)(loser.player()) &&
            // One that fires from afar has fought nobody.
            !(action instanceof Bombard_1.default) &&
            (0, veteranPromotionRules_1.isBattle)(loser, winner, action)), new Criterion_1.default((loser, winner, action) => (0, chances_1.militaryLeaderChance)(winner, action.unit() === winner, game) > 0 &&
            game.strategyNotes.getByKey(madeOne(winner)) === undefined &&
            !game.units
                .getByPlayer(winner.player())
                .some((unit) => unit instanceof Units_1.MilitaryLeader)), new Effect_1.default((loser, winner, action) => {
            if (game.rng() >=
                (0, chances_1.militaryLeaderChance)(winner, action.unit() === winner, game)) {
                return;
            }
            const tile = placeFor(winner);
            if (tile === null) {
                return;
            }
            game.strategyNotes.register(new StrategyNote_1.default(madeOne(winner), true));
            const leader = new Units_1.MilitaryLeader(null, winner.player(), tile, game.rules);
            game.engine.emit('unit:leader', leader, winner);
        })),
        new Destroyed_1.default('civ3-leaders:unit/destroyed/forget', new Effect_1.default((unit) => {
            const note = game.strategyNotes.getByKey(madeOne(unit));
            if (note) {
                game.strategyNotes.unregister(note);
            }
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=defeated.js.map