"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unitNationalities = exports.UnitNationalityRegistry = exports.UnitNationality = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** Whose people a unit is of, where that isn't its owner's: one that was captured stays what it was. */
class UnitNationality extends DataObject_1.DataObject {
    constructor(unit, nation) {
        super();
        this._unit = unit;
        this._nation = nation;
        this.addKey('nation', 'unit');
    }
    nation() {
        return this._nation;
    }
    unit() {
        return this._unit;
    }
}
exports.UnitNationality = UnitNationality;
class UnitNationalityRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(UnitNationality);
        this._byUnit = this.index((entry) => entry.unit());
    }
    getByUnit(unit) {
        var _a;
        return (_a = this._byUnit.get(unit)[0]) !== null && _a !== void 0 ? _a : null;
    }
}
exports.UnitNationalityRegistry = UnitNationalityRegistry;
/** Saved with the game. */
exports.unitNationalities = (0, Extension_1.defineExtension)('civ3-unit:nationalities', {
    create: () => new UnitNationalityRegistry(),
    disposition: 'state',
});
exports.default = UnitNationality;
//# sourceMappingURL=UnitNationality.js.map