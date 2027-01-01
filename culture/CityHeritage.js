"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityHeritages = exports.CityHeritageRegistry = exports.CityHeritage = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * What a city's owner has built there themself, and in which year: only that makes culture for them, and twice as much
 *  once it is old. A city that changes hands starts afresh.
 */
class CityHeritage extends DataObject_1.DataObject {
    constructor(city, foundedOn = 0) {
        super();
        this._built = {};
        this._takenFrom = null;
        this._takenOn = null;
        this._city = city;
        this._foundedOn = foundedOn;
        this.addKey('built', 'city', 'foundedOn', 'takenFrom', 'takenOn');
    }
    /** The year `building`, by its class's name, was built here by the city's owner, or `null` if it wasn't. */
    builtIn(building) {
        var _a;
        return (_a = this._built[building]) !== null && _a !== void 0 ? _a : null;
    }
    built() {
        return { ...this._built };
    }
    city() {
        return this._city;
    }
    /** The turn the city was founded. */
    foundedOn() {
        return this._foundedOn;
    }
    /** Who the city's owner took it from by force, or `null` if it came to them any other way. */
    takenFrom() {
        var _a;
        return (_a = this._takenFrom) !== null && _a !== void 0 ? _a : null;
    }
    /** The turn they took it, or `null`. */
    takenOn() {
        var _a;
        return (_a = this._takenOn) !== null && _a !== void 0 ? _a : null;
    }
    setTaken(turn, from) {
        this._takenFrom = from;
        this._takenOn = turn;
    }
    /** Forgets it all, as the city changes hands. */
    clear() {
        this._built = {};
        this._takenFrom = null;
        this._takenOn = null;
    }
    record(building, year) {
        this._built[building] = year;
    }
}
exports.CityHeritage = CityHeritage;
class CityHeritageRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CityHeritage);
        this._byCity = this.index((heritage) => heritage.city());
    }
    getByCity(city) {
        var _a;
        return (_a = this._byCity.get(city)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** The city's, made the first time it is asked for: only to add to, as one made is saved. */
    forCity(city) {
        const existing = this.getByCity(city);
        if (existing !== null) {
            return existing;
        }
        const heritage = new CityHeritage(city);
        this.register(heritage);
        return heritage;
    }
}
exports.CityHeritageRegistry = CityHeritageRegistry;
exports.cityHeritages = (0, Extension_1.defineExtension)('civ3-culture:heritage', {
    create: () => new CityHeritageRegistry(),
    disposition: 'state',
});
exports.default = CityHeritage;
//# sourceMappingURL=CityHeritage.js.map