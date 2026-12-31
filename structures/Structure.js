"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Structure = void 0;
const PutUp_1 = require("./Rules/PutUp");
const TileImprovement_1 = require("@civ-clone/core-tile-improvement/TileImprovement");
/** Something Workers put up on the land, and are used up by, that serves only the player it belongs to. */
class Structure extends TileImprovement_1.default {
    constructor(tile, player, ruleRegistry) {
        super(tile, ruleRegistry);
        this._player = player;
        this.addKey('player');
        ruleRegistry.process(PutUp_1.default, this);
    }
    player() {
        return this._player;
    }
    setPlayer(player) {
        this._player = player;
    }
}
exports.Structure = Structure;
exports.default = Structure;
//# sourceMappingURL=Structure.js.map