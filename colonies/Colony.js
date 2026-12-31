"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Colony = void 0;
const TileImprovement_1 = require("@civ-clone/core-tile-improvement/TileImprovement");
/** What brings its player a resource that lies in nobody's land, once a road joins it to a city of theirs. */
class Colony extends TileImprovement_1.default {
    constructor(tile, player, ruleRegistry) {
        super(tile, ruleRegistry);
        this._player = player;
        this.addKey('player');
    }
    player() {
        return this._player;
    }
}
exports.Colony = Colony;
exports.default = Colony;
//# sourceMappingURL=Colony.js.map