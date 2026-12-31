"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scoreHistories = exports.ScoreHistoryRegistry = exports.ScoreHistory = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** What each part of `player`'s score has come to over the turns they have played, added together. */
class ScoreHistory extends DataObject_1.default {
    constructor(player) {
        super();
        this._totals = {};
        this._turns = 0;
        this._player = player;
        this.addKey('player', 'totals', 'turns');
    }
    /** The average of `term` over the turns so far, or `null` before there are any. */
    average(term) {
        var _a;
        return this._turns === 0
            ? null
            : Math.floor(((_a = this._totals[term]) !== null && _a !== void 0 ? _a : 0) / this._turns);
    }
    player() {
        return this._player;
    }
    /** Adds a turn. */
    record(terms) {
        this._turns++;
        this._totals = Object.fromEntries(Object.entries(terms).map(([term, value]) => {
            var _a;
            return [
                term,
                ((_a = this._totals[term]) !== null && _a !== void 0 ? _a : 0) + value,
            ];
        }));
    }
    totals() {
        return { ...this._totals };
    }
    turns() {
        return this._turns;
    }
}
exports.ScoreHistory = ScoreHistory;
class ScoreHistoryRegistry extends EntityRegistry_1.default {
    constructor() {
        super(ScoreHistory);
        this._byPlayer = this.index((history) => history.player());
    }
    getByPlayer(player) {
        var _a;
        return (_a = this._byPlayer.get(player)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** `player`'s, made the first time it is asked for: only to add to, as one made is saved. */
    forPlayer(player) {
        const existing = this.getByPlayer(player);
        if (existing !== null) {
            return existing;
        }
        const history = new ScoreHistory(player);
        this.register(history);
        return history;
    }
}
exports.ScoreHistoryRegistry = ScoreHistoryRegistry;
/** Every civilization's scores so far, saved with the game. */
exports.scoreHistories = (0, Extension_1.defineExtension)('civ3-score:history', {
    create: () => new ScoreHistoryRegistry(),
    disposition: 'state',
});
exports.default = ScoreHistory;
//# sourceMappingURL=ScoreHistory.js.map