"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.foreigners = exports.ForeignersRegistry = exports.Foreigners = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * What another civilization has left in a city it once held: how many of its citizens are still of that nationality,
 *  how many of those resist, how much culture it gathered there, and from when to when the city was last its own.
 */
class Foreigners extends DataObject_1.DataObject {
    constructor(city, player) {
        super();
        this._citizens = 0;
        this._culture = 0;
        this._held = 0;
        this._lostOn = 0;
        this._resisting = 0;
        this._city = city;
        this._player = player;
        this.addKey('citizens', 'city', 'culture', 'held', 'lostOn', 'player', 'resisting');
    }
    citizens() {
        return this._citizens;
    }
    city() {
        return this._city;
    }
    culture() {
        return this._culture;
    }
    /** For how many turns the city was `player`'s, when they lost it. */
    held() {
        return this._held;
    }
    /** The turn they lost it. */
    lostOn() {
        return this._lostOn;
    }
    player() {
        return this._player;
    }
    resisting() {
        return this._resisting;
    }
    setCitizens(citizens) {
        this._citizens = Math.max(0, citizens);
        this._resisting = Math.min(this._resisting, this._citizens);
    }
    setCulture(culture) {
        this._culture = culture;
    }
    setLost(turn, held) {
        this._lostOn = turn;
        this._held = held;
    }
    setResisting(resisting) {
        this._resisting = Math.max(0, Math.min(resisting, this._citizens));
    }
}
exports.Foreigners = Foreigners;
class ForeignersRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Foreigners);
        this._byCity = this.index((foreigners) => foreigners.city());
    }
    getByCity(city) {
        return this._byCity.get(city);
    }
    of(city, player) {
        var _a;
        return ((_a = this.getByCity(city).find((foreigners) => foreigners.player() === player)) !== null && _a !== void 0 ? _a : null);
    }
    /** What `player` has in `city`, made the first time it is asked for: only to add to, as one made is saved. */
    forPlayer(city, player) {
        const existing = this.of(city, player);
        if (existing !== null) {
            return existing;
        }
        const foreigners = new Foreigners(city, player);
        this.register(foreigners);
        return foreigners;
    }
}
exports.ForeignersRegistry = ForeignersRegistry;
exports.foreigners = (0, Extension_1.defineExtension)('civ3-culture:foreigners', {
    create: () => new ForeignersRegistry(),
    disposition: 'state',
});
exports.default = Foreigners;
//# sourceMappingURL=Foreigners.js.map