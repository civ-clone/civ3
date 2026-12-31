"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.knowWork = void 0;
const core_game_1 = require("@civ-clone/core-game");
/**
 * Has `game` know how the work its units begin is finished. Each action says so to the default game alone, as it is
 *  loaded, and what is owed to a game's units is in that game: without this nothing there could finish it.
 */
const knowWork = ({ pendingEffects }) => {
    const known = core_game_1.defaultGame.pendingEffects;
    if (pendingEffects === known) {
        return;
    }
    known
        .handlers()
        .filter((handler) => !pendingEffects.handlers().includes(handler))
        .forEach((handler) => pendingEffects.handler(handler, (effect, ...context) => 
    // It isn't owed there, so this only finishes it.
    known.discharge(effect, ...context)));
};
exports.knowWork = knowWork;
exports.default = exports.knowWork;
//# sourceMappingURL=ownWork.js.map