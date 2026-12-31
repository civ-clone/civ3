"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.owedAdvances = exports.OwedAdvance = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** How many advances a person may still choose for nothing: kept, so that a saved game asks them again. */
class OwedAdvance extends DataObject_1.default {
    constructor(player, count) {
        super();
        this._player = player;
        this._count = count;
        this.addKey('count', 'player');
    }
    count() {
        return this._count;
    }
    player() {
        return this._player;
    }
    set(count) {
        this._count = count;
    }
}
exports.OwedAdvance = OwedAdvance;
/** Who is owed any. */
exports.owedAdvances = (0, Extension_1.defineExtension)('civ3-science:owed-advances', {
    create: () => new EntityRegistry_1.default(OwedAdvance),
    disposition: 'state',
});
exports.default = OwedAdvance;
//# sourceMappingURL=OwedAdvance.js.map