"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Actions_1 = require("@civ-clone/library-unit/Actions");
const sleepAboard_1 = require("@civ-clone/base-unit-orders/sleepAboard");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const breakPeace_1 = require("../../lib/breakPeace");
const movedRules_1 = require("@civ-clone/base-unit-lifecycle/lib/movedRules");
/** What follows from a move, as in any of the games (`base-unit-lifecycle`). A ship is lost at sea as its turn ends. */
const getRules = (game) => (0, movedRules_1.default)('civ3-unit', {
    cityRegistry: game.cities,
    engine: game.engine,
    interactionRegistry: game.interactions,
    randomNumberGenerator: game.rng,
    ruleRegistry: game.rules,
    transportRegistry: game.transports,
    unitRegistry: game.units,
}, {
    Move: Actions_1.Move,
    Disembark: Actions_1.Disembark,
    attacks: [Actions_1.Attack, Actions_1.SneakAttack],
    breakPeace: (unit, action) => (0, breakPeace_1.default)(unit, action, game.interactions, game.rules),
    // One woken aboard sleeps again as the ship sails on, so it isn't asked for orders until it's picked out again.
    carried: (cargo) => {
        if ((0, sleepAboard_1.isLandUnitAtSea)(cargo) &&
            game.transports.hasUnit(cargo) &&
            !(cargo.busy() instanceof Stowed_1.default)) {
            (0, sleepAboard_1.restow)(cargo);
        }
    },
});
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=moved.js.map