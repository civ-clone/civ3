"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.feelingItsWay = exports.unseenOn = exports.forgetFound = exports.hasFound = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const Actions_1 = require("../Actions");
const GoTo_1 = require("@civ-clone/base-unit-action-goto/GoTo");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const submerged_1 = require("@civ-clone/base-unit-seen/lib/submerged");
const keyFor = (vessel) => (0, StrategyNote_1.generateKey)('civ3-unit:found', vessel), foundOf = (vessel, tile, { strategyNotes }) => {
    var _a;
    const found = (_a = strategyNotes.getByKey(keyFor(vessel))) === null || _a === void 0 ? void 0 : _a.value();
    return found !== undefined && found.tile === tile ? found.by : [];
};
/** Whether `player` has run into `vessel` on `tile`: it's known to them until it moves from there. */
const hasFound = (vessel, player, tile, game) => foundOf(vessel, tile, game).includes(player);
exports.hasFound = hasFound;
const find = (vessel, player, game) => {
    game.strategyNotes.replace(new StrategyNote_1.default(keyFor(vessel), {
        by: [...foundOf(vessel, vessel.tile(), game), player],
        tile: vessel.tile(),
    }));
};
/** Nobody need remember where `vessel` was. */
const forgetFound = (vessel, { strategyNotes }) => {
    const note = strategyNotes.getByKey(keyFor(vessel));
    if (note) {
        strategyNotes.unregister(note);
    }
};
exports.forgetFound = forgetFound;
/** The submarines on `tile` that `player` hasn't found. */
const unseenOn = (tile, player, game) => [
    ...new Set(game.units
        .getByTile(tile)
        .filter((unit) => !(0, seen_1.isSeenBy)(unit, player, game.rules))
        .map((unit) => { var _a; return (_a = (0, submerged_1.submergedVessel)(unit, game)) !== null && _a !== void 0 ? _a : unit; })),
];
exports.unseenOn = unseenOn;
/**
 * `move`, offered as if nobody were where it goes, as far as its unit's player knows. Whoever turns out to be there stops
 *  it: the unit stays where it is, out of what the step costs, and has found them, at war or at peace, until they move. What
 *  it does about that is for its next order. (In the original the two fight at once, which starts wars nobody meant.)
 */
const feelingItsWay = (move, game) => {
    const perform = move.perform;
    // Not one of the move's own keys: nothing sent or saved is to have it.
    return Object.defineProperty(move, 'perform', {
        value: (...args) => {
            var _a;
            const unit = move.unit(), player = unit.player(), vessels = (0, exports.unseenOn)(move.to(), player, game);
            if (vessels.length === 0) {
                return perform.apply(move, args);
            }
            vessels.forEach((vessel) => {
                find(vessel, player, game);
                game.engine.emit('unit:found', vessel, unit);
            });
            // A journey ends here: it would otherwise carry on by itself once the way is clear, whatever its player had done since.
            //  Emptied in place, as whatever is following it hands the unit back when there's no more of it.
            (_a = game.strategyNotes.getByKey((0, GoTo_1.generateKey)(unit))) === null || _a === void 0 ? void 0 : _a.value().splice(0);
            new Actions_1.AbortMove(move.from(), move.to(), unit, vessels[0].player(), game.rules).perform();
        },
    });
};
exports.feelingItsWay = feelingItsWay;
//# sourceMappingURL=unseen.js.map