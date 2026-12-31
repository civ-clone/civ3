"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.captureAll = exports.isUndefended = exports.canCapture = exports.isDefenceless = void 0;
const Units_1 = require("../Units");
const nationOf_1 = require("./nationOf");
const Types_1 = require("../Types");
const Taken_1 = require("../Rules/Unit/Taken");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const unitTable_1 = require("../unitTable");
/** Whether `unit` can't defend itself at all: those who work, settle and explore, and guns. */
const isDefenceless = (unit) => {
    var _a, _b;
    return unit instanceof Types_1.Land &&
        (unit instanceof Units_1.ArmyUnit
            ? unit.defence().value()
            : (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.defence) !== null && _b !== void 0 ? _b : unit.defence().value()) === 0;
};
exports.isDefenceless = isDefenceless;
/** Whether `unit` captures whom it finds without a defence. The barbarians only destroy them. */
const canCapture = (unit) => unit instanceof Types_1.Land &&
    !(0, isBarbarian_1.default)(unit.player()) &&
    unit.attack().value() > 0;
exports.canCapture = canCapture;
const foreignersOn = (tile, player, game) => game.units
    .getByTile(tile)
    .filter((unit) => unit.player() !== player && !unit.destroyed());
/** Whether there is somebody else's unit on `tile`, and none that can defend it. */
const isUndefended = (tile, player, game) => {
    const others = foreignersOn(tile, player, game);
    return others.length > 0 && others.every(exports.isDefenceless);
};
exports.isUndefended = isUndefended;
// Guns are used only by those who know how to make them.
const canUse = (unit, player, game) => {
    const entry = (0, unitTable_1.unitEntry)(unit);
    return (unit instanceof Units_1.Workers ||
        unit instanceof Units_1.Scout ||
        unit instanceof Units_1.Explorer ||
        ((entry === null || entry === void 0 ? void 0 : entry.bombard) !== undefined &&
            !entry.neverBuilt &&
            (entry.advance === undefined ||
                game.playerResearch.getByPlayer(player).completed(entry.advance))));
};
// What becomes of `unit`: those who now serve `by`'s player, which is nobody if it was destroyed.
const take = (unit, by, game) => {
    const player = by.player(), nation = (0, nationOf_1.nationOf)(unit, game), tile = unit.tile();
    game.rules.process(Taken_1.default, unit, by);
    if (unit instanceof Units_1.Settlers) {
        unit.destroy(player);
        // Only its own people found a civilization's cities, so they are put to work.
        return [1, 2].map(() => {
            const workers = new Units_1.Workers(null, player, tile, game.rules);
            workers.moves().set(0);
            (0, nationOf_1.setNation)(workers, nation, game);
            return workers;
        });
    }
    if (!canUse(unit, player, game)) {
        unit.destroy(player);
        return [];
    }
    unit.transfer(player);
    (0, nationOf_1.setNation)(unit, nation, game);
    return [unit];
};
/** Has `by`'s player take everybody else's units on `tile`, none of which can defend themselves. */
const captureAll = (by, tile, game) => {
    const hauls = new Map();
    const all = foreignersOn(tile, by.player(), game).filter(exports.isDefenceless), 
    // Those who are kept first: with its last Settlers gone, a civilization can be gone, and all else it has with it.
    kept = all.filter((unit) => canUse(unit, by.player(), game));
    [...kept, ...all.filter((unit) => !kept.includes(unit))].forEach((unit) => {
        var _a;
        if (unit.destroyed()) {
            return;
        }
        const from = unit.player(), haul = (_a = hauls.get(from)) !== null && _a !== void 0 ? _a : { from, captured: [], destroyed: [] }, name = unit.sourceClass().name, taken = take(unit, by, game);
        haul.captured.push(...taken.map((each) => each.sourceClass().name));
        if (taken.length === 0) {
            haul.destroyed.push(name);
        }
        hauls.set(from, haul);
    });
    hauls.forEach((haul) => {
        game.engine.emit('units:captured', by, haul, tile);
    });
};
exports.captureAll = captureAll;
//# sourceMappingURL=capture.js.map