"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uprisings = exports.Uprising = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** The era that two civilizations had reached when the barbarians last looked. */
class Uprising extends DataObject_1.default {
    constructor(era) {
        super();
        this._era = era;
        this.addKey('era');
    }
    era() {
        return this._era;
    }
    set(era) {
        this._era = era;
    }
}
exports.Uprising = Uprising;
/** One in each game, once there is any. */
exports.uprisings = (0, Extension_1.defineExtension)('civ3-barbarians:uprising', {
    create: () => new EntityRegistry_1.default(Uprising),
    disposition: 'state',
});
exports.default = Uprising;
//# sourceMappingURL=Uprising.js.map