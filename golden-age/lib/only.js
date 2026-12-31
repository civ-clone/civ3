"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startTheirs = exports.stillToCome = exports.WONDERS = exports.OWN_UNIT = void 0;
const goldenAge_1 = require("@civ-clone/base-golden-age/goldenAge");
const GoldenAgesStarted_1 = require("@civ-clone/base-golden-age/GoldenAgesStarted");
/** What starts a golden age: the civilization's own unit winning a battle, or its Wonders. */
exports.OWN_UNIT = 'own-unit';
exports.WONDERS = 'wonders';
/** Whether `player` is still to have their golden age: a civilization has one, and only one. */
const stillToCome = (player, game) => game.extension(GoldenAgesStarted_1.goldenAgesStarted).count(player) === 0;
exports.stillToCome = stillToCome;
/** Starts `player`'s golden age, unless they've had it. */
const startTheirs = (player, cause, game) => {
    if ((0, exports.stillToCome)(player, game) && (0, goldenAge_1.startGoldenAge)(player, cause, game)) {
        game.engine.emit('player:golden-age', player, cause);
    }
};
exports.startTheirs = startTheirs;
//# sourceMappingURL=only.js.map