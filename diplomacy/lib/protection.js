"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.leaveWar = exports.comeToAid = exports.callsForAid = exports.forgetEnemy = exports.forgetAid = exports.isHelpingAgainst = exports.helpedAgainst = void 0;
const protectors_1 = require("@civ-clone/base-deal-term-mutual-protection/protectors");
const AidGiven_1 = require("../Records/AidGiven");
const Interactions_1 = require("../Interactions");
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
const Peace_1 = require("@civ-clone/base-diplomacy-declaration-peace/Peace");
const standing_1 = require("./standing");
const declareWar_1 = require("./declareWar");
const agreeing_1 = require("@civ-clone/core-agreement/agreeing");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const dependenciesFor = (game) => ({
    interactionRegistry: game.interactions,
    ruleRegistry: game.rules,
});
const aidGiven = (game, player) => game.interactions
    .getByPlayer(player)
    .filter((interaction) => interaction instanceof AidGiven_1.default);
/** Everybody `player` is helping in a war with `enemy`, by a pact. */
const helpedAgainst = (game, player, enemy) => aidGiven(game, player)
    .filter((aid) => aid.helper() === player && aid.against() === enemy)
    .map((aid) => aid.helped());
exports.helpedAgainst = helpedAgainst;
/** Whether `player` was called into a war with `enemy` by a pact, and is to stay in it for now. */
const isHelpingAgainst = (game, player, enemy) => (0, exports.helpedAgainst)(game, player, enemy).length > 0;
exports.isHelpingAgainst = isHelpingAgainst;
/** Forgets what was asked under a pact between two that is over: the next one asks nothing for it. */
const forgetAid = (game, player, other) => {
    if (!(0, protectors_1.protects)(game, player, other)) {
        aidGiven(game, player)
            .filter((aid) => aid.players().includes(other))
            .forEach((aid) => game.interactions.unregister(aid));
    }
};
exports.forgetAid = forgetAid;
/** `enemy` is defeated, so nobody can leave a war with them. */
const forgetEnemy = (game, enemy) => game.interactions
    .entries()
    .filter((interaction) => interaction instanceof AidGiven_1.default && interaction.against() === enemy)
    .forEach((aid) => game.interactions.unregister(aid));
exports.forgetEnemy = forgetEnemy;
/**
 * Whether an attack on `victim`, at `tiles`, brings in whoever protects them: only one on their own land does. An army of
 *  theirs beaten in somebody else's is their own affair.
 */
const callsForAid = (victim, tiles) => tiles.some((tile) => (0, TileOwner_1.holderOf)(tile) === victim);
exports.callsForAid = callsForAid;
/**
 * `attacker` attacked `victim` at home: whoever has a mutual protection pact with `victim` goes to war with `attacker`,
 *  asked or not. It matters neither who of the two began their war, nor what `attacker` is to them: nobody is held to
 *  have broken a peace, or anything else agreed, with an attacker for it. `struck` is everybody hit by the one attack.
 */
const comeToAid = (game, attacker, victim, struck = [victim]) => {
    // Nor does a fight with whoever an add-on keeps out of the contest for the world, as a city state, bring others in.
    if (attacker === victim ||
        (0, civilizations_1.default)([attacker, victim], game.rules).length < 2) {
        return;
    }
    const dependencies = dependenciesFor(game);
    (0, protectors_1.protectorsOf)(game, victim)
        .filter((protector) => protector !== attacker)
        // One already at war with them has a pact to keep all the same. But whoever is hit first is the one who is helped,
        //  whatever comes to the other in that war after, and two hit at once help each other out of nothing.
        .filter((protector) => {
        if (!struck.includes(protector) &&
            !aidGiven(game, protector).some((aid) => aid.players().includes(victim) && aid.against() === attacker)) {
            game.interactions.register(new AidGiven_1.default(protector, victim, attacker, game.rules, game.turn));
        }
        return !(0, standing_1.atWar)(dependencies, protector, attacker);
    })
        .forEach((protector) => {
        game.interactions
            .getByPlayers(protector, attacker)
            .filter((interaction) => interaction instanceof Peace_1.default && interaction.active())
            .forEach((peace) => peace.expire(null));
        game
            .extension(Agreement_1.agreements)
            .getByPlayers(protector, attacker)
            .forEach((agreement) => (0, agreeing_1.endAgreement)(game, agreement, { brokenBy: null, reason: 'war' }));
        (0, declareWar_1.declareWar)(dependencies, protector, attacker, true);
        // After the war, as civilizations that meet without one do so in peace.
        if (!(0, standing_1.haveMet)(dependencies, protector, attacker)) {
            game.interactions.register(new Interactions_1.Contact(protector, attacker, game.rules, game.turn));
        }
        game.engine.emit('player:came-to-aid', protector, victim, attacker);
    });
};
exports.comeToAid = comeToAid;
/**
 * `player` and `enemy` made peace. Where `player` was called on against them, and whoever they were helping is still at
 *  war with them, `player` has gone back on that pact. One who was helped may make peace when they like, and nobody has
 *  to go on helping them then.
 */
const leaveWar = (game, player, enemy) => aidGiven(game, player)
    .filter((aid) => aid.against() === enemy)
    .forEach((aid) => {
    const { interactions } = game, [helper, helped] = [aid.helper(), aid.helped()];
    interactions.unregister(aid);
    // Whoever was helped has left the war, so nobody is held to it.
    if (helper !== player) {
        return;
    }
    (0, protectors_1.pactsOf)(game, helper)
        .filter((agreement) => agreement.players().includes(helped))
        .forEach((agreement) => (0, agreeing_1.endAgreement)(game, agreement, {
        brokenBy: helper,
        reason: 'broken-off',
    }));
});
exports.leaveWar = leaveWar;
//# sourceMappingURL=protection.js.map