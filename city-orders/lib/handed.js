"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.forgetHanded = exports.noteHanded = exports.handed = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const keyFor = (cityBuild) => (0, StrategyNote_1.generateKey)('civ3-city-orders:handed', cityBuild);
/** How many shields of what `cityBuild` has were given to it, and not for a Great Wonder. */
const handed = (cityBuild, { strategyNotes }) => { var _a, _b; return (_b = (_a = strategyNotes.getByKey(keyFor(cityBuild))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0; };
exports.handed = handed;
/** Notes `shields` more of them. The note stays until what the city builds is done, or they are lost. */
const noteHanded = (cityBuild, shields, game) => game.strategyNotes.replace(new StrategyNote_1.default(keyFor(cityBuild), (0, exports.handed)(cityBuild, game) + shields));
exports.noteHanded = noteHanded;
const forgetHanded = (cityBuild, { strategyNotes }) => {
    const note = strategyNotes.getByKey(keyFor(cityBuild));
    if (note) {
        strategyNotes.unregister(note);
    }
};
exports.forgetHanded = forgetHanded;
//# sourceMappingURL=handed.js.map