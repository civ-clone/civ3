"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.demobilise = exports.mobilise = exports.canMobilise = exports.isMobilised = void 0;
const Mobilisation_1 = require("../Mobilisation");
const Advances_1 = require("../../science/Advances");
const isMobilised = (player, game) => game.extension(Mobilisation_1.mobilisations).getByPlayer(player) !== null;
exports.isMobilised = isMobilised;
/** Whether `player` can mobilise: at any time once they know Nationalism, at war or not. */
const canMobilise = (player, game) => {
    var _a;
    return ((_a = game.playerResearch.getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.completed(Advances_1.Nationalism)) === true &&
        !(0, exports.isMobilised)(player, game);
};
exports.canMobilise = canMobilise;
const mobilise = (player, game) => {
    if (!(0, exports.canMobilise)(player, game)) {
        return false;
    }
    game
        .extension(Mobilisation_1.mobilisations)
        .register(new Mobilisation_1.Mobilisation(player, game.turn.value()));
    game.engine.emit('player:mobilised', player);
    return true;
};
exports.mobilise = mobilise;
/** Puts `player` back to what they do in peace, if they were mobilised. */
const demobilise = (player, game) => {
    const mobilisation = game.extension(Mobilisation_1.mobilisations).getByPlayer(player);
    if (mobilisation === null) {
        return;
    }
    game.extension(Mobilisation_1.mobilisations).unregister(mobilisation);
    game.engine.emit('player:demobilised', player);
};
exports.demobilise = demobilise;
//# sourceMappingURL=mobilise.js.map