"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mayDemand = exports.lastMet = void 0;
const Accept_1 = require("@civ-clone/core-diplomacy/Proposal/Accept");
const Acknowledge_1 = require("@civ-clone/core-diplomacy/Proposal/Acknowledge");
const DemandTribute_1 = require("@civ-clone/library-diplomacy/Proposals/DemandTribute");
const Dialogue_1 = require("@civ-clone/core-diplomacy/Negotiation/Dialogue");
const Gold_1 = require("@civ-clone/base-city-yield-gold/Gold");
const JoinWar_1 = require("@civ-clone/library-diplomacy/Proposals/JoinWar");
const JoinWarWithGift_1 = require("@civ-clone/library-diplomacy/Proposals/JoinWarWithGift");
const Negotiation_1 = require("@civ-clone/core-diplomacy/Negotiation");
const OfferPeace_1 = require("@civ-clone/library-diplomacy/Proposals/OfferPeace");
const OpenedTalks_1 = require("@civ-clone/base-diplomacy/OpenedTalks");
const PeaceTerm_1 = require("@civ-clone/base-deal-term-peace/PeaceTerm");
const ProposeDeal_1 = require("@civ-clone/core-diplomacy/Negotiation/ProposeDeal");
const RestartsClock_1 = require("../Rules/Negotiation/RestartsClock");
const lastMet = (dependencies, player, other, before = null) => {
    const negotiations = dependencies.interactionRegistry
        .getByPlayers(player, other)
        .filter((interaction) => interaction instanceof Negotiation_1.default)
        // In the order they were held: a stable sort keeps a turn's meetings in the order they were registered.
        .sort((a, b) => a.when() - b.when()), until = before === null ? negotiations.length : negotiations.indexOf(before);
    return negotiations
        .slice(0, until === -1 ? negotiations.length : until)
        .reduce((clock, negotiation) => {
        const turn = negotiation.when(), players = negotiation.players(), 
        // The person comes first in talks they opened.
        leader = players[negotiation instanceof OpenedTalks_1.default ? 1 : 0], restarts = dependencies.ruleRegistry
            .process(RestartsClock_1.default, negotiation)
            .every((answer) => answer);
        return negotiation.interactions().reduce((clock, action) => {
            var _a;
            if (action instanceof Accept_1.default) {
                const proposal = action.proposal();
                if (proposal instanceof OfferPeace_1.default ||
                    // Or one on any deal an add-on lets the person put, in talks they opened or the leader's own. A call to
                    //  war has a rule of its own below, and one it pays for doesn't move the clock.
                    (proposal instanceof ProposeDeal_1.default &&
                        !(proposal instanceof JoinWar_1.default) &&
                        (
                        // What was carried out, so one that lapsed as it was accepted made no peace.
                        (_a = proposal
                            .settled()) === null || _a === void 0 ? void 0 : _a.terms().some((term) => term instanceof PeaceTerm_1.default))) ||
                    (proposal instanceof JoinWar_1.default &&
                        !(proposal instanceof JoinWarWithGift_1.default) &&
                        proposal.by() === leader)) {
                    return turn + 16;
                }
                if (proposal instanceof DemandTribute_1.default &&
                    proposal.by() !== leader &&
                    proposal.tribute() instanceof Gold_1.default &&
                    proposal.tribute().value() > 0) {
                    return turn;
                }
            }
            if (action instanceof Acknowledge_1.default &&
                action.proposal() instanceof Dialogue_1.default &&
                action.proposal().key() === 'overruled') {
                return turn + 16;
            }
            return clock;
        }, restarts ? turn : clock);
    }, null);
};
exports.lastMet = lastMet;
const mayDemand = (dependencies, negotiation) => {
    var _a;
    const [player, other] = negotiation.players(), clock = (_a = (0, exports.lastMet)(dependencies, player, other, negotiation)) !== null && _a !== void 0 ? _a : 0;
    return dependencies.turn.value() - clock >= 16;
};
exports.mayDemand = mayDemand;
exports.default = exports.lastMet;
//# sourceMappingURL=clock.js.map