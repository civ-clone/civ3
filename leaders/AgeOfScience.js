"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.agesOfScience = exports.AgeOfScienceRegistry = exports.AgeOfScience = exports.AGE_OF_SCIENCE_PERCENT = exports.AGE_OF_SCIENCE_TURNS = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** How long one lasts, in turns, and what it adds to its player's research, in percent. */
exports.AGE_OF_SCIENCE_TURNS = 20;
exports.AGE_OF_SCIENCE_PERCENT = 25;
/** The age a scientific leader starts for their own people. */
class AgeOfScience extends DataObject_1.DataObject {
    constructor(player) {
        super();
        this._turnsLeft = exports.AGE_OF_SCIENCE_TURNS;
        this._player = player;
        this.addKey('player', 'turnsLeft');
    }
    player() {
        return this._player;
    }
    turnsLeft() {
        return this._turnsLeft;
    }
    pass() {
        this._turnsLeft--;
    }
}
exports.AgeOfScience = AgeOfScience;
class AgeOfScienceRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(AgeOfScience);
        this._byPlayer = this.index((age) => age.player());
    }
    getByPlayer(player) {
        var _a;
        return (_a = this._byPlayer.get(player)[0]) !== null && _a !== void 0 ? _a : null;
    }
}
exports.AgeOfScienceRegistry = AgeOfScienceRegistry;
/** Saved with the game. */
exports.agesOfScience = (0, Extension_1.defineExtension)('civ3-leaders:age-of-science', {
    create: () => new AgeOfScienceRegistry(),
    disposition: 'state',
});
exports.default = AgeOfScience;
//# sourceMappingURL=AgeOfScience.js.map