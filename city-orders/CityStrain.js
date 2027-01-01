"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityStrains = exports.CityStrainRegistry = exports.CityStrain = exports.TURNS_SWAYED = exports.TURNS_A_CITIZEN = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** For how many turns each citizen spent or drafted makes one of those left unhappy. */
exports.TURNS_A_CITIZEN = 20;
/**
 * For how many turns those a rival's propaganda won over in vain are unhappy. Ours: players who tested the original's
 *  espionage found that they are for a while, and not for how long.
 */
exports.TURNS_SWAYED = 5;
/**
 * What a city's people still hold against its owner: turns of unhappiness left for citizens spent on hurrying, and for
 *  those drafted, each a counter that every citizen adds to and every turn takes one from. And those who listened to a
 *  rival's propaganda while too few others did, all of them for the same few turns.
 */
class CityStrain extends DataObject_1.DataObject {
    constructor(city) {
        super();
        this._drafted = 0;
        this._draftedOn = -1;
        this._draftedThen = 0;
        this._hurried = 0;
        this._swayed = 0;
        this._swayedTurns = 0;
        this._city = city;
        this.addKey('city', 'drafted', 'draftedOn', 'draftedThen', 'hurried', 'swayed', 'swayedTurns');
    }
    city() {
        return this._city;
    }
    drafted() {
        return this._drafted;
    }
    /** The turn anybody was last drafted. */
    draftedOn() {
        return this._draftedOn;
    }
    /** How many were drafted that turn. */
    draftedThen() {
        return this._draftedThen;
    }
    hurried() {
        return this._hurried;
    }
    /** How many a rival's propaganda won over in vain, while they're unhappy for it. None in a save from before this. */
    swayed() {
        var _a;
        return this.swayedTurns() > 0 ? (_a = this._swayed) !== null && _a !== void 0 ? _a : 0 : 0;
    }
    /** For how many more turns they are. */
    swayedTurns() {
        var _a;
        return (_a = this._swayedTurns) !== null && _a !== void 0 ? _a : 0;
    }
    /** Whether there is nothing left to hold against anybody. */
    isOver() {
        return this._hurried + this._drafted + this.swayedTurns() === 0;
    }
    draft(turn) {
        this._draftedThen = this._draftedOn === turn ? this._draftedThen + 1 : 1;
        this._draftedOn = turn;
        this._drafted += exports.TURNS_A_CITIZEN;
    }
    hurry(citizens) {
        this._hurried += citizens * exports.TURNS_A_CITIZEN;
    }
    /** `citizens` listened to propaganda. Another try finds many of the same people, so the most at once counts. */
    sway(citizens) {
        if (citizens > 0) {
            this._swayed = Math.max(this.swayed(), citizens);
            // It happens in the rival's turn, and the owner's next takes one off before anybody is asked how they feel.
            this._swayedTurns = exports.TURNS_SWAYED + 1;
        }
    }
    pass() {
        this._drafted = Math.max(0, this._drafted - 1);
        this._hurried = Math.max(0, this._hurried - 1);
        this._swayedTurns = Math.max(0, this.swayedTurns() - 1);
    }
}
exports.CityStrain = CityStrain;
class CityStrainRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CityStrain);
        this._byCity = this.index((strain) => strain.city());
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
        const strain = new CityStrain(city);
        this.register(strain);
        return strain;
    }
}
exports.CityStrainRegistry = CityStrainRegistry;
/** Saved with the game. */
exports.cityStrains = (0, Extension_1.defineExtension)('civ3-city-orders:strain', {
    create: () => new CityStrainRegistry(),
    disposition: 'state',
});
exports.default = CityStrain;
//# sourceMappingURL=CityStrain.js.map