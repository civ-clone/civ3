"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearedForests = exports.ClearedForestRegistry = exports.ClearedForest = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** A tile whose forest has given its shields: one planted there again gives none. */
class ClearedForest extends DataObject_1.DataObject {
    constructor(tile) {
        super();
        this._tile = tile;
        this.addKey('tile');
    }
    tile() {
        return this._tile;
    }
}
exports.ClearedForest = ClearedForest;
class ClearedForestRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(ClearedForest);
        this._byTile = this.index((cleared) => cleared.tile());
    }
    has(tile) {
        return this._byTile.get(tile).length > 0;
    }
}
exports.ClearedForestRegistry = ClearedForestRegistry;
/** Saved with the game. */
exports.clearedForests = (0, Extension_1.defineExtension)('civ3-city-orders:cleared', {
    create: () => new ClearedForestRegistry(),
    disposition: 'state',
});
exports.default = ClearedForest;
//# sourceMappingURL=ClearedForest.js.map