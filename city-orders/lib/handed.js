"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.forgetHanded = exports.handed = exports.noteHanded = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const keyFor = (cityBuild) => (0, StrategyNote_1.generateKey)('civ3-city-orders:handed', cityBuild);
/** Notes that `shields` of what `cityBuild` has were given to it this turn, and not for a Great Wonder. */
const noteHanded = (cityBuild, shields, game) => game.strategyNotes.replace(new StrategyNote_1.default(keyFor(cityBuild), [
    game.turn.value(),
    (0, exports.handed)(cityBuild, game) + shields,
]));
exports.noteHanded = noteHanded;
/** How many such shields `cityBuild` was given this turn. */
const handed = (cityBuild, { strategyNotes, turn }) => {
    var _a, _b;
    const [given, shields] = (_b = (_a = strategyNotes
        .getByKey(keyFor(cityBuild))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : [0, 0];
    return given === turn.value() ? shields : 0;
};
exports.handed = handed;
const forgetHanded = (cityBuild, { strategyNotes }) => {
    const note = strategyNotes.getByKey(keyFor(cityBuild));
    if (note) {
        strategyNotes.unregister(note);
    }
};
exports.forgetHanded = forgetHanded;
//# sourceMappingURL=handed.js.map