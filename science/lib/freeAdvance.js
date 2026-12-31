"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.learnFree = exports.askForOwed = void 0;
const OwedAdvance_1 = require("../OwedAdvance");
const ChoiceMeta_1 = require("@civ-clone/core-client/ChoiceMeta");
const advanceTable_1 = require("../advanceTable");
const isHuman_1 = require("../../difficulty/isHuman");
const costs = new Map(advanceTable_1.advanceTable.map(({ advance, cost }) => [advance, cost]));
/** Those `research`'s player could begin, what they are learning first and then the dearest. */
const bestFirst = (research) => {
    const current = research.researching();
    return [...research.available()].sort((a, b) => {
        var _a, _b;
        return Number(b === current) - Number(a === current) ||
            ((_a = costs.get(b)) !== null && _a !== void 0 ? _a : 0) - ((_b = costs.get(a)) !== null && _b !== void 0 ? _b : 0);
    });
};
const owedTo = (game, player) => {
    var _a;
    return (_a = game
        .extension(OwedAdvance_1.owedAdvances)
        .entries()
        .find((owed) => owed.player() === player)) !== null && _a !== void 0 ? _a : null;
};
// Whom a question is open with, so that they are asked one at a time.
const asking = new WeakSet();
/** Asks a person for each advance they are owed, one after another, and has them learn it. */
const askForOwed = async (game, player) => {
    const owed = owedTo(game, player), [client] = game.clients.getBy('player', player);
    if (owed === null || client === undefined || asking.has(owed)) {
        return;
    }
    const research = game.playerResearch.getByPlayer(player);
    asking.add(owed);
    try {
        while (owed.count() > 0) {
            const open = bestFirst(research);
            if (open.length === 0) {
                break;
            }
            const chosen = await client.chooseFromList(new ChoiceMeta_1.default(open, 'research.free-advance'));
            // Nothing is learned by a player who is out of the game by the time they answer.
            if (!game.players.includes(player)) {
                break;
            }
            // They may have learned it while they made up their mind: they are asked again.
            if (research.available().includes(chosen)) {
                owed.set(owed.count() - 1);
                research.addAdvance(chosen);
            }
        }
        game.extension(OwedAdvance_1.owedAdvances).unregister(owed);
    }
    finally {
        asking.delete(owed);
    }
};
exports.askForOwed = askForOwed;
/**
 * `research`'s player learns `count` advances for nothing: one by chance of those that `among` allows, or their choice.
 *  A computer player takes what it's learning first, and then the dearest it could begin.
 */
const learnFree = (game, research, count = 1, among = null) => {
    const player = research.player();
    if (among === null && (0, isHuman_1.default)(player, game.clients)) {
        const owed = owedTo(game, player);
        if (owed === null) {
            game.extension(OwedAdvance_1.owedAdvances).register(new OwedAdvance_1.default(player, count));
        }
        else {
            owed.set(owed.count() + count);
        }
        (0, exports.askForOwed)(game, player).catch(console.error);
        return;
    }
    for (let given = 0; given < count; given++) {
        const open = among === null
            ? bestFirst(research)
            : research.available().filter(among), advance = open[among === null ? 0 : Math.floor(game.rng() * open.length)];
        if (advance === undefined) {
            return;
        }
        research.addAdvance(advance);
    }
};
exports.learnFree = learnFree;
exports.default = exports.learnFree;
//# sourceMappingURL=freeAdvance.js.map