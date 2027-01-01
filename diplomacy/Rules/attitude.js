"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const attitude_1 = require("../lib/attitude");
const AgreementEnded_1 = require("@civ-clone/core-agreement/Rules/AgreementEnded");
const Accept_1 = require("@civ-clone/core-diplomacy/Proposal/Accept");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Decline_1 = require("@civ-clone/core-diplomacy/Proposal/Decline");
const Defeated_1 = require("@civ-clone/core-unit/Rules/Defeated");
const DemandTribute_1 = require("@civ-clone/library-diplomacy/Proposals/DemandTribute");
const AllianceAgainstTerm_1 = require("@civ-clone/base-deal-term-alliance-against/AllianceAgainstTerm");
const allies_1 = require("@civ-clone/base-deal-term-alliance-against/allies");
const MutualProtectionTerm_1 = require("@civ-clone/base-deal-term-mutual-protection/MutualProtectionTerm");
const Razed_1 = require("../../city-orders/Razed");
const RightOfPassageTerm_1 = require("@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Expired_1 = require("@civ-clone/core-diplomacy/Rules/Declaration/Expired");
const Gift_1 = require("@civ-clone/library-diplomacy/Proposals/Gift");
const Yields_1 = require("@civ-clone/library-city/Yields");
const Lost_1 = require("@civ-clone/core-city/Rules/Lost");
const OfferPeaceWithGift_1 = require("@civ-clone/library-diplomacy/Proposals/OfferPeaceWithGift");
const Peace_1 = require("@civ-clone/base-diplomacy-declaration-peace/Peace");
const signedPeace_1 = require("../lib/signedPeace");
const Resolved_1 = require("@civ-clone/core-diplomacy/Rules/Proposal/Resolved");
const Taken_1 = require("../../unit/Rules/Unit/Taken");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const standing_1 = require("../lib/standing");
const nationality_1 = require("../../unit/lib/nationality");
// What computer players come to hold for or against each other, and against a person (`lib/attitude`).
const getRules = (game) => {
    const atWarWith = (player, other) => (0, standing_1.atWar)({ interactionRegistry: game.interactions }, player, other), 
    // Whoever is at war with `victim` thinks the better of `player` for hurting them.
    enemiesOf = (victim, player) => (0, attitude_1.witnesses)(game, player, victim).filter((other) => atWarWith(other, victim)), 
    // Everybody `player` going back on `other` is a warning to: not whoever they do it for, by an alliance against them.
    strangersTo = (player, other) => (0, attitude_1.witnesses)(game, player, other).filter((witness) => !(0, allies_1.areAlliedAgainst)(game, player, witness, other)), beatenOpenly = new Criterion_1.default((loser, winner) => winner !== null &&
        winner.player() !== loser.player() &&
        !(0, nationality_1.hidesNationality)(loser) &&
        !(0, nationality_1.hidesNationality)(winner)), beaten = new Effect_1.default((loser, winner) => enemiesOf(loser.player(), winner.player()).forEach((other) => (0, attitude_1.remember)(game, other, winner.player(), 'fought-our-enemy', -1))), razed = (loser, by) => {
        (0, attitude_1.remember)(game, loser, by, 'razed-our-city', 12);
        (0, attitude_1.witnesses)(game, by, loser).forEach((other) => (0, attitude_1.remember)(game, other, by, 'razed-a-city', 1));
        enemiesOf(loser, by).forEach((other) => (0, attitude_1.remember)(game, other, by, 'fought-our-enemy', -7));
    };
    return [
        new TurnStart_1.default('civ3-diplomacy:player/turn-start/attitude-fades', new Effect_1.default((player) => (0, attitude_1.forget)(game, player))),
        // The peace two civilizations meet in counts for half what one they signed after a war does.
        new Expired_1.default('civ3-diplomacy:declaration/expired/broke-peace', new Criterion_1.default((declaration, by = null) => declaration instanceof Peace_1.default && by !== null), new Effect_1.default((declaration, by) => {
            const victim = declaration.players().find((player) => player !== by);
            if (by === null || victim === undefined) {
                return;
            }
            const signed = (0, signedPeace_1.haveSignedPeace)(game, by, victim);
            if ((0, attitude_1.remembers)(game, victim, by, 'broke-peace')) {
                (0, attitude_1.remember)(game, victim, by, 'war-again', 4);
            }
            (0, attitude_1.remember)(game, victim, by, 'broke-peace', signed ? 8 : 4);
            // Whoever is fighting the victim is glad of it, and may well have asked for it.
            strangersTo(by, victim)
                .filter((other) => !atWarWith(other, victim))
                .forEach((other) => (0, attitude_1.remember)(game, other, by, 'broke-peace-with-another', signed ? 2 : 1));
        })),
        // A right of passage broken off, by either side, is worse with an army let in by it. Each one broken counts.
        //  Not one that ends as a payment for it was missed, which isn't the same as going back on it.
        new AgreementEnded_1.default('civ3-diplomacy:agreement/ended/broke-passage', new Criterion_1.default((agreement, { brokenBy, reason }) => brokenBy !== null &&
            reason !== 'not-given' &&
            agreement.running().some((term) => term instanceof RightOfPassageTerm_1.default)), new Effect_1.default((agreement, { brokenBy }) => {
            const other = agreement
                .players()
                .find((player) => player !== brokenBy), isInside = game.units
                .getByPlayer(brokenBy)
                .some((unit) => (0, TileOwner_1.holderOf)(unit.tile()) === other);
            (0, attitude_1.remember)(game, other, brokenBy, 'broke-passage', isInside ? 6 : 4);
            strangersTo(brokenBy, other).forEach((witness) => (0, attitude_1.remember)(game, witness, brokenBy, 'broke-passage-with-another', isInside ? 2 : 1));
        })),
        // An alliance gone back on, and a pact of mutual protection as much. To stop paying for an alliance is to go back on it,
        //  as the war it was signed for goes on. Its enemy, who is glad of it, holds nothing against anybody.
        ...[
            ['broke-alliance', AllianceAgainstTerm_1.default],
            ['broke-protection', MutualProtectionTerm_1.default],
        ].map(([cause, Type]) => new AgreementEnded_1.default(`civ3-diplomacy:agreement/ended/${cause}`, new Criterion_1.default((agreement, { brokenBy, reason }) => brokenBy !== null &&
            (reason !== 'not-given' || Type === AllianceAgainstTerm_1.default) &&
            agreement.running().some((term) => term instanceof Type)), new Effect_1.default((agreement, { brokenBy }) => {
            const other = agreement
                .players()
                .find((player) => player !== brokenBy);
            (0, attitude_1.remember)(game, other, brokenBy, cause, 12);
            strangersTo(brokenBy, other)
                .filter((witness) => witness !== (0, allies_1.enemyIn)(agreement))
                .forEach((witness) => (0, attitude_1.remember)(game, witness, brokenBy, `${cause}-with-another`, 2));
        }))),
        new Lost_1.default('civ3-diplomacy:city/lost/razed', new Criterion_1.default((city, player, by, cause, destroyed) => destroyed && by !== null && by !== player), new Effect_1.default((city, player, by) => razed(player, by))),
        // One its captor held first, if only until they had been asked.
        new Lost_1.default('civ3-diplomacy:city/lost/razed-after', new Criterion_1.default((city, player, by, cause) => by === null &&
            cause instanceof Razed_1.default &&
            // Nobody is left to mind, where it was their last.
            game.players.includes(cause.loser())), new Effect_1.default((city, player, by, cause) => razed(cause.loser(), cause.by()))),
        new Defeated_1.default('civ3-diplomacy:unit/defeated/fought-our-enemy', beatenOpenly, beaten),
        new Taken_1.default('civ3-diplomacy:unit/taken/fought-our-enemy', beatenOpenly, beaten),
        new Resolved_1.default('civ3-diplomacy:proposal/resolved/tribute-remembered', new Criterion_1.default((resolution, proposal) => proposal instanceof DemandTribute_1.default &&
            (resolution instanceof Accept_1.default || resolution instanceof Decline_1.default)), new Effect_1.default(async (resolution, proposal) => {
            const [demanding, asked] = [proposal.by(), resolution.by()];
            (0, attitude_1.remember)(game, asked, demanding, 'demanded-tribute', 2);
            (0, attitude_1.remember)(game, demanding, asked, 'tribute', resolution instanceof Accept_1.default ? -1 : 1);
        })),
        new Resolved_1.default('civ3-diplomacy:proposal/resolved/gifts-remembered', new Criterion_1.default((resolution, proposal) => resolution instanceof Accept_1.default &&
            (proposal instanceof OfferPeaceWithGift_1.default || proposal instanceof Gift_1.default)), new Effect_1.default(async (resolution, proposal) => {
            const gifts = proposal instanceof OfferPeaceWithGift_1.default
                ? proposal.gifts()
                : [proposal.gift()], gold = gifts
                .filter((gift) => gift instanceof Yields_1.Gold)
                .reduce((total, gift) => total + gift.value(), 0);
            (0, attitude_1.remember)(game, resolution.by(), proposal.by(), 'gifts', -Math.floor(gold / 10));
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=attitude.js.map