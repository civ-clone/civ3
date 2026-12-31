"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.researchTime = exports.ResearchTimeRegistry = exports.ResearchTime = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** How many turns `player` has been learning what they are learning now. */
class ResearchTime extends DataObject_1.default {
    constructor(player) {
        super();
        /** By its class's name, which a save keeps. */
        this._subject = null;
        this._turns = 0;
        this._player = player;
        this.addKey('player', 'subject', 'turns');
    }
    /** Counts a turn. */
    pass() {
        this._turns++;
    }
    player() {
        return this._player;
    }
    /** Begins on `subject`, at no turns: whether it's a different one from before. */
    start(subject) {
        if (this._subject === subject.name) {
            return false;
        }
        this._subject = subject.name;
        this._turns = 0;
        return true;
    }
    /** Ends it, so the same subject taken up again (a repeatable one) starts from nothing. */
    stop() {
        this._subject = null;
        this._turns = 0;
    }
    subject() {
        return this._subject;
    }
    turns() {
        return this._turns;
    }
}
exports.ResearchTime = ResearchTime;
class ResearchTimeRegistry extends EntityRegistry_1.default {
    constructor() {
        super(ResearchTime);
        this._byPlayer = this.index((time) => time.player());
    }
    /** `player`'s, made the first time it is asked for. */
    getByPlayer(player) {
        const [existing] = this._byPlayer.get(player);
        if (existing !== undefined) {
            return existing;
        }
        const time = new ResearchTime(player);
        this.register(time);
        return time;
    }
}
exports.ResearchTimeRegistry = ResearchTimeRegistry;
/** How long each player has been learning what they are learning, saved with the game. */
exports.researchTime = (0, Extension_1.defineExtension)('civ3-science:research-time', {
    create: () => new ResearchTimeRegistry(),
    disposition: 'state',
});
exports.default = ResearchTime;
//# sourceMappingURL=ResearchTime.js.map