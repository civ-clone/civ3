"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.stepNumbers = void 0;
const meetingSteps_1 = require("@civ-clone/base-diplomacy/lib/meetingSteps");
const AdvanceTaken_1 = require("../../Dialogues/AdvanceTaken");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Step_1 = require("@civ-clone/core-diplomacy/Rules/Negotiation/Step");
const audience_1 = require("../../lib/audience");
const clock_1 = require("../../lib/clock");
const meetingDeals_1 = require("@civ-clone/base-diplomacy/lib/meetingDeals");
const meeting_1 = require("../../lib/meeting");
const RuleIds_1 = require("../../RuleIds");
const OpenedTalks_1 = require("@civ-clone/base-diplomacy/OpenedTalks");
const standing_1 = require("../../lib/standing");
const exchanged_1 = require("../../lib/exchanged");
const warCall_1 = require("../../lib/warCall");
exports.stepNumbers = {
    openKnowledge: 6,
    provokingTribute: 50,
    goldUnit: 50,
    advanceGiftFear: 4,
    goldGift: (fear) => 2 * fear - 4,
    quietFear: 2,
};
const getRules = (dependencies, random) => (0, meetingSteps_1.meetingSteps)(dependencies, {
    // Whether it's a Diplomat's audience is settled as the meeting is first worked out, so that the request is
    //  taken up by this negotiation and no later one.
    meeting: (negotiation) => {
        (0, audience_1.diplomatAudience)(dependencies, negotiation);
        return (0, meeting_1.meetingFor)(dependencies, negotiation, random);
    },
    envoyAudience: (negotiation) => (0, audience_1.diplomatAudience)(dependencies, negotiation),
    hasSenate: (player) => (0, standing_1.republican)(dependencies, player),
    mayDemand: (negotiation) => (0, clock_1.mayDemand)(dependencies, negotiation),
    warCall: (negotiation) => (0, warCall_1.warCallTerms)(dependencies, negotiation),
    overruled: (player) => (0, standing_1.republican)(dependencies, player),
    carriesOnAfterPeace: true,
    // What each proposal has the two give, which `Rules/Deal/terms` gives as it's accepted.
    deals: (0, meetingDeals_1.meetingDeals)(dependencies),
    advanceTaken: (player, advance, negotiation) => new AdvanceTaken_1.default(player, advance, negotiation, dependencies.ruleRegistry),
    takenBy: exchanged_1.takenBy,
}, exports.stepNumbers).map(([applies, next], index) => new Step_1.default(`${RuleIds_1.MEETING_STEP_RULE}/${index}`, new Criterion_1.default((negotiation) => !(negotiation instanceof OpenedTalks_1.default) &&
    applies(negotiation) &&
    next(negotiation) !== null), new Effect_1.default((negotiation) => next(negotiation))));
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=step.js.map