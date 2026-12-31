"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const war_1 = require("../lib/war");
const MayNegotiate_1 = require("@civ-clone/library-diplomacy/Rules/Player/MayNegotiate");
const MayOpenTalks_1 = require("@civ-clone/base-diplomacy/Rules/MayOpenTalks");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const Vendetta_1 = require("@civ-clone/library-diplomacy/Declarations/Vendetta");
const declareWar_1 = require("../lib/declareWar");
const allies_1 = require("@civ-clone/base-deal-term-alliance-against/allies");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("../../difficulty/isHuman");
const protection_1 = require("../lib/protection");
const wouldGoToWar_1 = require("../lib/wouldGoToWar");
/** When a war is too fresh to talk about, and when two computer players have had enough of one. */
const getRules = (game, dependencies) => {
    const isComputer = (player) => !(0, isBarbarian_1.default)(player) && !(0, isHuman_1.default)(player, game.clients), tooSoon = (player, other) => (0, war_1.tooSoonToTalk)(dependencies, player, other), 
    // By an alliance against `other`, or a pact with whoever they attacked.
    isBound = (player, other) => (0, allies_1.alliancesAgainst)(game, player, other).length > 0 ||
        (0, protection_1.isHelpingAgainst)(game, player, other), hadEnough = (player, other) => {
        var _a;
        return ((_a = (0, war_1.turnsAtWar)(dependencies, player, other)) !== null && _a !== void 0 ? _a : 0) >= war_1.LONG_WAR &&
            !isBound(player, other) &&
            !isBound(other, player) &&
            !(0, wouldGoToWar_1.default)(dependencies, player, other) &&
            !(0, wouldGoToWar_1.default)(dependencies, other, player);
    };
    return [
        new MayNegotiate_1.default('civ3-diplomacy:player/may-negotiate/war-is-fresh', new Criterion_1.default(tooSoon), new Effect_1.default(() => false)),
        new MayOpenTalks_1.default('civ3-diplomacy:player/may-open-talks/war-is-fresh', new Criterion_1.default(tooSoon), new Effect_1.default(() => false)),
        // They needn't meet for it, as those that fight overseas may never again.
        new TurnStart_1.default('civ3-diplomacy:player/turn-start/ends-long-wars', new Criterion_1.default(isComputer), new Effect_1.default((player) => game.players
            .entries()
            .filter((other) => other !== player &&
            isComputer(other) &&
            // Not somebody who is out of the game.
            game.cities.getByPlayer(other).length > 0 &&
            hadEnough(player, other))
            .forEach((other) => {
            // What either held against the other for how it began is over with it, or they'd never talk again.
            (0, declareWar_1.activeDeclarations)(dependencies, Vendetta_1.default, player, other).forEach((grudge) => grudge.expire(null));
            (0, declareWar_1.makePeace)(dependencies, player, other);
        }))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=war.js.map