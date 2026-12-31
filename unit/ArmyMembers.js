"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.armyMembers = exports.ArmyMembersRegistry = exports.ArmyMembers = void 0;
const unitTable_1 = require("./unitTable");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** Who is in an army. Each was a unit of its own until it joined, which is for good, so only its kind and rank are kept. */
class ArmyMembers extends DataObject_1.DataObject {
    constructor(army) {
        super();
        this._kinds = [];
        this._ranks = [];
        this._army = army;
        this.addKey('army', 'kinds', 'ranks');
    }
    army() {
        return this._army;
    }
    /** The names of their kinds, in the order they joined. */
    kinds() {
        return this._kinds;
    }
    /** How practised each is. */
    ranks() {
        return this._ranks;
    }
    add({ entry, rank }) {
        this._kinds = [...this._kinds, entry.unit.name];
        this._ranks = [...this._ranks, rank];
    }
    entries() {
        return this._kinds.flatMap((kind, index) => {
            const entry = unitTable_1.unitTable.find(({ unit }) => unit.name === kind);
            return entry === undefined
                ? []
                : [{ entry, rank: this._ranks[index] }];
        });
    }
}
exports.ArmyMembers = ArmyMembers;
class ArmyMembersRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(ArmyMembers);
        this._byArmy = this.index((members) => members.army());
    }
    getByArmy(army) {
        var _a;
        return (_a = this._byArmy.get(army)[0]) !== null && _a !== void 0 ? _a : null;
    }
}
exports.ArmyMembersRegistry = ArmyMembersRegistry;
/** Saved with the game. */
exports.armyMembers = (0, Extension_1.defineExtension)('civ3-unit:army-members', {
    create: () => new ArmyMembersRegistry(),
    disposition: 'state',
});
exports.default = ArmyMembers;
//# sourceMappingURL=ArmyMembers.js.map