"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.smokingVolcanoes = exports.SmokingVolcano = exports.SMOKING_TURNS = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const core_game_1 = require("@civ-clone/core-game");
/** How many turns a volcano smokes before it erupts: no source has the number, so this is ours. */
exports.SMOKING_TURNS = 2;
/** A volcano that is about to erupt, for whoever lives near it to see. */
class SmokingVolcano extends DataObject_1.default {
    constructor(tile) {
        super();
        this._turnsLeft = exports.SMOKING_TURNS;
        this._tile = tile;
        this.addKey('tile', 'turnsLeft');
    }
    tile() {
        return this._tile;
    }
    turnsLeft() {
        return this._turnsLeft;
    }
    pass() {
        this._turnsLeft--;
    }
}
exports.SmokingVolcano = SmokingVolcano;
/** Saved with the game. */
exports.smokingVolcanoes = (0, core_game_1.defineExtension)('civ3-nature:smoking', {
    create: () => new EntityRegistry_1.default(SmokingVolcano),
    disposition: 'state',
});
exports.default = SmokingVolcano;
//# sourceMappingURL=SmokingVolcano.js.map