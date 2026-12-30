"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerHandlers = exports.countDisorder = exports.disorderTurns = exports.leaderCelebration = exports.civilDisorder = exports.LEADER_CELEBRATION = exports.CIVIL_DISORDER = void 0;
const Engine_1 = require("@civ-clone/core-engine/Engine");
const core_pending_effect_1 = require("@civ-clone/core-pending-effect");
const cityStatus_1 = require("@civ-clone/base-city-happiness-status/lib/cityStatus");
/** Recorded in the save for a city in disorder, with how many turns running it has been (`disorderTurns`). */
exports.CIVIL_DISORDER = 'civ3-city-happiness:civil-disorder';
/** Recorded in the save for a city celebrating "We Love the King Day". */
exports.LEADER_CELEBRATION = 'civ3-city-happiness:leader-celebration';
const civilDisorder = (city, pendingEffects = core_pending_effect_1.instance) => (0, cityStatus_1.cityStatus)(exports.CIVIL_DISORDER, city, pendingEffects);
exports.civilDisorder = civilDisorder;
const leaderCelebration = (city, pendingEffects = core_pending_effect_1.instance) => (0, cityStatus_1.cityStatus)(exports.LEADER_CELEBRATION, city, pendingEffects);
exports.leaderCelebration = leaderCelebration;
/** How many turns running a city whose disorder is `recorded` has been in it. */
const disorderTurns = (recorded) => { var _a; return recorded === null ? 0 : Number((_a = recorded.data().turns) !== null && _a !== void 0 ? _a : 1); };
exports.disorderTurns = disorderTurns;
/** Another turn of the disorder `recorded`. */
const countDisorder = (recorded) => recorded.setData({ turns: String((0, exports.disorderTurns)(recorded) + 1) });
exports.countDisorder = countDisorder;
/** Registered with the rules, at import, so a status loaded from a save can still end. */
const registerHandlers = (pendingEffects = core_pending_effect_1.instance, engine = Engine_1.instance) => {
    (0, cityStatus_1.registerCityStatusHandler)(exports.CIVIL_DISORDER, 'city:order-restored', pendingEffects, engine);
    (0, cityStatus_1.registerCityStatusHandler)(exports.LEADER_CELEBRATION, 'city:leader-celebration-ended', pendingEffects, engine);
};
exports.registerHandlers = registerHandlers;
//# sourceMappingURL=cityStatus.js.map