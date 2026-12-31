"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.callElection = void 0;
const Elections_1 = require("../Elections");
const victory_1 = require("./victory");
const ChoiceMeta_1 = require("@civ-clone/core-client/ChoiceMeta");
const isHuman_1 = require("../../difficulty/isHuman");
/**
 * Who is being asked now: not again while they think about it. A game saved with the question open asks afresh, at the
 *  start of their next turn.
 */
const asking = new WeakMap();
/** The elections of the United Nations, while they stand: whoever has them first is their founder. */
const electionsIn = (game) => {
    const wonder = (0, victory_1.unitedNationsIn)(game), registry = game.extension(Elections_1.elections);
    if (wonder === null) {
        return null;
    }
    const holder = wonder.city().player();
    let [current] = registry.entries();
    if (current === undefined) {
        current = new Elections_1.default(holder, game.turn.value());
        registry.register(current);
    }
    else if (!(0, victory_1.contenders)(game).includes(current.founder())) {
        // Their founder is out of the game, and whoever has the city speaks for them.
        current.passTo(holder);
    }
    return current;
};
/**
 * Asks whoever founded the United Nations, as their turn starts, whether to hold an election, when one is due. It's held on
 *  the next turn, so that everybody else can be asked for their vote as that starts. A computer player always holds it.
 */
const callElection = async (player, game) => {
    const current = electionsIn(game);
    if (current === null ||
        current.founder() !== player ||
        // Whoever can't win holds none: there are none until somebody else has the city.
        !(0, victory_1.contenders)(game).includes(player) ||
        game.turn.value() < current.due()) {
        return;
    }
    const [client] = game.clients.getBy('player', player);
    let hold = true;
    if (client !== undefined && (0, isHuman_1.default)(player, game.clients)) {
        if (asking.get(current) === player) {
            return;
        }
        asking.set(current, player);
        try {
            hold = await client.chooseFromList(new ChoiceMeta_1.default(
            // Not now first, as calling one could have somebody else win.
            [false, true], 'united-nations.hold-election'));
        }
        finally {
            if (asking.get(current) === player) {
                asking.delete(current);
            }
        }
        // They were lost while their founder thought about it, or are somebody else's to speak for.
        if (electionsIn(game) !== current ||
            current.founder() !== player ||
            // Or the computer called one in their place, while they were away.
            game.turn.value() < current.due()) {
            return;
        }
    }
    // Asked again at the start of their next turn.
    if (hold === null) {
        return;
    }
    const turn = game.turn.value();
    if (hold) {
        current.call(turn + 1, turn + victory_1.TURNS_BETWEEN_ELECTIONS);
    }
    else {
        current.putOff(turn + victory_1.TURNS_AFTER_DECLINING);
    }
};
exports.callElection = callElection;
exports.default = exports.callElection;
//# sourceMappingURL=callElection.js.map