"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.plantedForests = exports.PlantedForestRegistry = exports.PlantedForest = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** A forest that was planted, and the name of the terrain it was planted on, with whether it had a shield: what is there
 *  again once it's cleared. */
class PlantedForest extends DataObject_1.DataObject {
    constructor(tile, terrain, shield) {
        super();
        this._shield = shield;
        this._tile = tile;
        this._terrain = terrain;
        this.addKey('shield', 'terrain', 'tile');
    }
    shield() {
        return this._shield;
    }
    terrain() {
        return this._terrain;
    }
    tile() {
        return this._tile;
    }
}
exports.PlantedForest = PlantedForest;
class PlantedForestRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(PlantedForest);
        this._byTile = this.index((planted) => planted.tile());
    }
    on(tile) {
        var _a;
        return (_a = this._byTile.get(tile)[0]) !== null && _a !== void 0 ? _a : null;
    }
}
exports.PlantedForestRegistry = PlantedForestRegistry;
/** Saved with the game. */
exports.plantedForests = (0, Extension_1.defineExtension)('civ3-world:planted-forests', {
    create: () => new PlantedForestRegistry(),
    disposition: 'state',
});
exports.default = PlantedForest;
//# sourceMappingURL=PlantedForest.js.map