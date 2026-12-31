"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.peaceHolds = exports.tooSoonToTalk = exports.turnsAtWar = exports.STRONG_ENOUGH_TO_CARRY_ON = exports.STRONG_ENOUGH_TO_START = exports.PEACE_HOLDS_FOR = exports.LONG_WAR = exports.NO_TALKS_FOR = void 0;
const standing_1 = require("./standing");
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const Peace_1 = require("@civ-clone/base-diplomacy-declaration-peace/Peace");
const War_1 = require("@civ-clone/base-diplomacy-declaration-war/War");
// When wars between civilizations start and end. How the original decides either was never published: players report that
//  nobody talks for about five turns after a war starts, and that strength, feelings and luck all count. These numbers
//  are mine, but for the peace, which the original's treaties hold for twenty turns.
/** How many turns from the start of a war a computer player won't talk to whoever it is at war with. */
exports.NO_TALKS_FOR = 5;
/** From how many turns a computer player only carries on with a war it is winning easily. */
exports.LONG_WAR = 20;
/** How many turns a computer player keeps a peace that was signed, but for a pact that calls on it. */
exports.PEACE_HOLDS_FOR = 20;
/**
 * How many times as strong as somebody a computer player has to be to start a war with them, by how it feels about them. The
 *  advisors call 1.2 times strong. Computer players trade so much that most of them are gracious to each other.
 */
exports.STRONG_ENOUGH_TO_START = {
    furious: 0,
    annoyed: 0.8,
    cautious: 1,
    polite: 1.2,
    gracious: 1.5,
};
/** How many times as strong as the other side a computer player has to be to carry on with a long war. */
exports.STRONG_ENOUGH_TO_CARRY_ON = 2;
/**
 * The turn the war the two are at began: as the last peace between them ended, or for two who never had one, as it was first
 *  declared, or else as they met. War declared again in the middle of one starts nothing.
 */
const warBegan = ({ interactionRegistry }, player, other) => {
    const between = interactionRegistry.getByPlayers(player, other), ended = between
        .filter((interaction) => interaction instanceof Peace_1.default && !interaction.active())
        .map((peace) => peace.expiry().expiry()), [first = null] = [War_1.default, Contact_1.default].flatMap((Type) => between.filter((interaction) => interaction instanceof Type));
    return ended.length > 0
        ? { declared: true, turn: Math.max(...ended) }
        : first === null
            ? null
            : { declared: first instanceof War_1.default, turn: first.when() };
};
/** How many turns the two have been at war: from when they met, if they met at it. `null` if they aren't. */
const turnsAtWar = (dependencies, player, other) => {
    if (!(0, standing_1.atWar)(dependencies, player, other)) {
        return null;
    }
    const began = warBegan(dependencies, player, other);
    return began === null ? 0 : dependencies.turn.value() - began.turn;
};
exports.turnsAtWar = turnsAtWar;
/** Whether the war the two are at has only just begun, too soon to talk about. One they met at isn't. */
const tooSoonToTalk = (dependencies, player, other) => {
    const began = (0, standing_1.atWar)(dependencies, player, other)
        ? warBegan(dependencies, player, other)
        : null;
    return (began !== null &&
        began.declared &&
        dependencies.turn.value() - began.turn < exports.NO_TALKS_FOR);
};
exports.tooSoonToTalk = tooSoonToTalk;
/**
 * Whether the two signed a peace, to end a war rather than as they met, so lately that a computer player still keeps it. Two
 *  who met at war, by a pact kept, had none before it.
 */
const peaceHolds = ({ interactionRegistry, turn }, player, other) => {
    const between = interactionRegistry.getByPlayers(player, other), current = between.find((interaction) => interaction instanceof Peace_1.default && interaction.active());
    return (current !== undefined &&
        between.some((interaction) => interaction !== current &&
            (interaction instanceof Peace_1.default || interaction instanceof War_1.default)) &&
        turn.value() - current.when() < exports.PEACE_HOLDS_FOR);
};
exports.peaceHolds = peaceHolds;
//# sourceMappingURL=war.js.map