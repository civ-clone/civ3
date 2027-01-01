"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mobilisations = exports.MobilisationRegistry = exports.Mobilisation = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** A civilization that has turned everything to making war, and the turn it did. */
class Mobilisation extends DataObject_1.default {
    constructor(player, since) {
        super();
        this._player = player;
        this._since = since;
        this.addKey('player', 'since');
    }
    player() {
        return this._player;
    }
    since() {
        return this._since;
    }
}
exports.Mobilisation = Mobilisation;
class MobilisationRegistry extends EntityRegistry_1.default {
    constructor() {
        super(Mobilisation);
        this._byPlayer = this.index((mobilisation) => mobilisation.player());
    }
    getByPlayer(player) {
        var _a;
        return (_a = this._byPlayer.get(player)[0]) !== null && _a !== void 0 ? _a : null;
    }
}
exports.MobilisationRegistry = MobilisationRegistry;
exports.mobilisations = (0, Extension_1.defineExtension)('civ3-mobilisation:mobilised', {
    create: () => new MobilisationRegistry(),
    disposition: 'state',
});
exports.default = Mobilisation;
//# sourceMappingURL=Mobilisation.js.map