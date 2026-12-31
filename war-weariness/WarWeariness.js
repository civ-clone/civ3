"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.warWeariness = exports.WarWearinessRegistry = exports.WarWeariness = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** How weary `player`'s people are of war with `rival`, in points: fewer than none while they're rallied to it. */
class WarWeariness extends DataObject_1.default {
    constructor(player, rival) {
        super();
        this._points = 0;
        this._player = player;
        this._rival = rival;
        this.addKey('player', 'points', 'rival');
    }
    add(points) {
        this._points += points;
    }
    player() {
        return this._player;
    }
    points() {
        return this._points;
    }
    rival() {
        return this._rival;
    }
    set(points) {
        this._points = points;
    }
}
exports.WarWeariness = WarWeariness;
class WarWearinessRegistry extends EntityRegistry_1.default {
    constructor() {
        super(WarWeariness);
        this._byPlayer = this.index((weariness) => weariness.player());
    }
    getByPlayer(player) {
        return [...this._byPlayer.get(player)];
    }
    /** `player`'s with `rival`, made the first time it is asked for: only to add to, as one made is saved. */
    between(player, rival) {
        const existing = this.getByPlayer(player).find((weariness) => weariness.rival() === rival);
        if (existing !== undefined) {
            return existing;
        }
        const weariness = new WarWeariness(player, rival);
        this.register(weariness);
        return weariness;
    }
}
exports.WarWearinessRegistry = WarWearinessRegistry;
/** How weary each civilization's people are of each war, saved with the game. */
exports.warWeariness = (0, Extension_1.defineExtension)('civ3-war-weariness:weariness', {
    create: () => new WarWearinessRegistry(),
    disposition: 'state',
});
exports.default = WarWeariness;
//# sourceMappingURL=WarWeariness.js.map