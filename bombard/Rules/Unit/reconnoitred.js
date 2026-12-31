"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const reconnaissance_1 = require("../../lib/reconnaissance");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Reconnoitred_1 = require("../Reconnoitred");
const airDefence_1 = require("../../lib/airDefence");
/** What is met on the way is met as on the way to bomb, so not everybody who looks comes back. */
const getRules = (game) => [
    new Reconnoitred_1.default('civ3-bombard:unit/reconnoitred/look', new Criterion_1.default((unit, tile, action) => (0, airDefence_1.default)(unit, tile, action, game)), new Effect_1.default((unit, tile) => {
        const player = unit.player();
        (0, reconnaissance_1.noteReconnaissance)(player, tile, game);
        game.playerWorlds
            .getByPlayer(player)
            .register(...tile.getSurroundingArea(reconnaissance_1.RECONNAISSANCE_SIGHT).entries());
        game.engine.emit('unit:reconnoitred', unit, tile);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=reconnoitred.js.map