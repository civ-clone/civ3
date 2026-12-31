"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const allies_1 = require("@civ-clone/base-deal-term-alliance-against/allies");
const AllianceAgainstTerm_1 = require("@civ-clone/base-deal-term-alliance-against/AllianceAgainstTerm");
const Created_1 = require("@civ-clone/core-diplomacy/Rules/Interaction/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const DealRuns_1 = require("@civ-clone/core-deal/Rules/DealRuns");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const MayNegotiate_1 = require("@civ-clone/library-diplomacy/Rules/Player/MayNegotiate");
const isHuman_1 = require("../../difficulty/isHuman");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const Peace_1 = require("@civ-clone/base-diplomacy-declaration-peace/Peace");
const standing_1 = require("../lib/standing");
const TermAvailable_1 = require("@civ-clone/core-deal/Rules/TermAvailable");
const declareWar_1 = require("../lib/declareWar");
const war_1 = require("../lib/war");
const agreeing_1 = require("@civ-clone/core-agreement/agreeing");
/**
 * A military alliance against somebody: whichever of the two isn't at war with them yet goes to war as it is signed, and
 *  whoever makes peace with them while it runs has broken it.
 */
const getRules = (game, dependencies) => {
    const leave = (player, enemy) => (0, allies_1.alliancesAgainst)(game, player, enemy).forEach((agreement) => (0, agreeing_1.endAgreement)(game, agreement, { brokenBy: player, reason: 'broken-off' }));
    return [
        new DealRuns_1.default('civ3-diplomacy:deal/runs/alliance-goes-to-war', 
        // After the agreement is made, so that each knows what the other's war is for (`lib/attitude`).
        new Low_1.default(), new Effect_1.default((deal) => {
            const signed = deal
                .terms()
                .filter((term) => term instanceof AllianceAgainstTerm_1.default);
            if (signed.length === 0) {
                return;
            }
            // Told before the wars it brings.
            game.engine.emit('player:allied-against', deal.by(), deal.other(), signed[0].against());
            signed
                .filter((term) => !(0, standing_1.atWar)(dependencies, term.from(), term.against()))
                .forEach((term) => (0, declareWar_1.declareWar)(dependencies, term.from(), term.against()));
        })),
        // A computer player makes no peace of its own that would break one. A person may still talk one of them into it.
        new MayNegotiate_1.default('civ3-diplomacy:player/may-negotiate/keeps-its-alliance', new Criterion_1.default((player, other) => ![player, other].some((one) => (0, isHuman_1.default)(one, game.clients)) &&
            ((0, allies_1.alliancesAgainst)(game, player, other).length > 0 ||
                (0, allies_1.alliancesAgainst)(game, other, player).length > 0)), new Effect_1.default(() => false)),
        // Nor does one sign up to a war with somebody it signed a peace with lately.
        new TermAvailable_1.default('civ3-diplomacy:term/available/keeps-its-peace', new Criterion_1.default((term) => term instanceof AllianceAgainstTerm_1.default &&
            !(0, isHuman_1.default)(term.from(), game.clients)), new Effect_1.default((term) => !(0, war_1.peaceHolds)(dependencies, term.from(), term.against()))),
        new Created_1.default('civ3-diplomacy:interaction/created/leaves-alliance', new Criterion_1.default((interaction) => interaction instanceof Peace_1.default), new Effect_1.default((interaction) => {
            const [player, other] = interaction.players();
            leave(player, other);
            leave(other, player);
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=alliance.js.map