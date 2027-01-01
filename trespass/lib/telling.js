"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tellToLeave = exports.answerOrders = exports.answerOrder = exports.canTell = void 0;
const trespassers_1 = require("./trespassers");
const ChoiceMeta_1 = require("@civ-clone/core-client/ChoiceMeta");
const ToldToLeave_1 = require("../Records/ToldToLeave");
const declareWar_1 = require("../../diplomacy/lib/declareWar");
const registerRules_1 = require("../../diplomacy/registerRules");
const isHuman_1 = require("../../difficulty/isHuman");
const attitude_1 = require("../../diplomacy/lib/attitude");
const withdraw_1 = require("./withdraw");
const wouldGoToWar_1 = require("../../diplomacy/lib/wouldGoToWar");
/** How much worse whoever is told thinks of whoever tells them, which passes. */
const ASKED = 1, ORDERED = 4;
/**
 * What `holder` can tell `player` whose units it sees on its land: to please go, and from the next turn on, if they are still
 *  there and could fight, to leave or go to war, unless there is nowhere for them to go. `null` if it can say nothing.
 */
const canTell = (holder, player, game) => {
    const units = (0, trespassers_1.trespassersSeen)(holder, player, game);
    if (units.length === 0) {
        return null;
    }
    const told = (0, trespassers_1.toldToLeave)(holder, player, game);
    if (told === null) {
        return 'ask';
    }
    return !told.isOrder() &&
        told.when() < game.turn.value() &&
        units.some((unit) => (0, trespassers_1.isArmed)(unit, game) && (0, withdraw_1.wayOut)(unit, game) !== null)
        ? 'order'
        : null;
};
exports.canTell = canTell;
const forget = (told, game) => {
    if (told !== null) {
        game.interactions.unregister(told);
    }
};
/** Every unit of `player`'s goes from `holder`'s land, and what they were told is done with. */
const leave = (player, holder, game) => {
    const gone = (0, withdraw_1.withdraw)((0, trespassers_1.trespassersOn)(holder, player, game), game), told = (0, trespassers_1.toldToLeave)(holder, player, game);
    forget(told, game);
    if (gone.length > 0) {
        game.engine.emit('units:withdrawn', player, holder, gone);
    }
};
const answer = async (player, holder, game) => {
    const dependencies = (0, registerRules_1.dependenciesOf)(game), told = (0, trespassers_1.toldToLeave)(holder, player, game), 
    // This order, and not one given since.
    stands = () => told !== null &&
        told.isOrder() &&
        (0, trespassers_1.toldToLeave)(holder, player, game) === told &&
        (0, trespassers_1.trespassersOn)(holder, player, game).length > 0;
    if (!stands()) {
        return;
    }
    if (!(0, isHuman_1.default)(player, game.clients)) {
        if ((0, wouldGoToWar_1.default)(dependencies, player, holder)) {
            forget(told, game);
            (0, declareWar_1.declareWar)(dependencies, player, holder);
        }
        else {
            leave(player, holder, game);
        }
        return;
    }
    const [client] = game.clients.getBy('player', player), fights = await client.chooseFromList(new ChoiceMeta_1.default([false, true], 'trespass.leave-or-fight', { player: holder }));
    // They may have gone, or be at war, before they answered.
    if (!stands()) {
        return;
    }
    if (fights === true) {
        // Answered: it mustn't be put to them again should they soon make peace.
        forget(told, game);
        (0, declareWar_1.declareWar)(dependencies, player, holder);
    }
    else {
        leave(player, holder, game);
    }
};
/** The orders being answered, and when each has been. */
const answering = new WeakMap();
/**
 * What `player` does about an order of `holder`'s: a person is asked, once however often this is called before they answer,
 *  and a computer player leaves unless it would fight.
 */
const answerOrder = (player, holder, game) => {
    const told = (0, trespassers_1.toldToLeave)(holder, player, game), already = told === null ? undefined : answering.get(told);
    if (told === null || already !== undefined) {
        return already !== null && already !== void 0 ? already : Promise.resolve();
    }
    const answered = answer(player, holder, game).finally(() => answering.delete(told));
    answering.set(told, answered);
    return answered;
};
exports.answerOrder = answerOrder;
/**
 * `player` answers every order to leave there is, one at a time, as a person is asked about each. Settles once they all are,
 *  those already being asked about too, so it can be called again to wait for them, or to ask after a load.
 */
const answerOrders = (player, game) => game.interactions
    .getByPlayer(player)
    .filter((interaction) => interaction instanceof ToldToLeave_1.default &&
    interaction.trespasser() === player &&
    interaction.isOrder())
    .reduce((before, told) => before.then(() => (0, exports.answerOrder)(player, told.holder(), game)), Promise.resolve());
exports.answerOrders = answerOrders;
/**
 * `holder` tells `player` to get off its land, as far as it has come to (`canTell`). A computer player answers an order at
 *  once, and a person as their turn starts. Whether anything was said.
 */
const tellToLeave = (holder, player, game) => {
    const saying = (0, exports.canTell)(holder, player, game);
    if (saying === null) {
        return false;
    }
    const isOrder = saying === 'order', told = (0, trespassers_1.toldToLeave)(holder, player, game);
    if (told === null) {
        game.interactions.register(new ToldToLeave_1.default(holder, player, isOrder, game.rules, game.turn));
    }
    else {
        told.setOrder(isOrder);
    }
    (0, attitude_1.remember)(game, player, holder, 'told-to-leave', isOrder ? ORDERED : ASKED);
    game.engine.emit('player:told-to-leave', player, holder, isOrder, (0, trespassers_1.trespassersSeen)(holder, player, game));
    if (isOrder && !(0, isHuman_1.default)(player, game.clients)) {
        void (0, exports.answerOrder)(player, holder, game);
    }
    return true;
};
exports.tellToLeave = tellToLeave;
//# sourceMappingURL=telling.js.map