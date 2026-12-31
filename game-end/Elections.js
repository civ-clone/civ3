"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.elections = exports.Elections = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** When the United Nations may next vote, and when they do. There is one at most, from when somebody has them. */
class Elections extends DataObject_1.default {
    constructor(founder, due) {
        super();
        this._held = null;
        this._founder = founder;
        this._due = due;
        this.addKey('due', 'founder', 'held');
    }
    /** The turn from which the founder is asked whether to hold the next. */
    due() {
        return this._due;
    }
    /** Whoever built the United Nations: it's theirs to ask for a vote, and they stand in each. */
    founder() {
        return this._founder;
    }
    /** The turn of the last election called, which may be yet to come. */
    held() {
        return this._held;
    }
    call(turn, due) {
        this._held = turn;
        this._due = due;
    }
    putOff(due) {
        this._due = due;
    }
    passTo(founder) {
        this._founder = founder;
    }
}
exports.Elections = Elections;
/** Saved with the game. */
exports.elections = (0, Extension_1.defineExtension)('civ3-game-end:elections', {
    create: () => new EntityRegistry_1.default(Elections),
    disposition: 'state',
});
exports.default = Elections;
//# sourceMappingURL=Elections.js.map