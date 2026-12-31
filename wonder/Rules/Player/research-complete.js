"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.sharedAtTurnStart = void 0;
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const Complete_1 = require("@civ-clone/core-science/Rules/Complete");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Obsolete_1 = require("@civ-clone/core-wonder/Rules/Obsolete");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const Interactions_1 = require("../../../diplomacy/Interactions");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isStanding_1 = require("@civ-clone/base-wonder/lib/isStanding");
/** How many civilizations that `player` has met know `AdvanceType`: not whoever an add-on keeps out of the contest, as its city states are. */
const knownBy = (AdvanceType, player, { interactions, playerResearch, rules }) => (0, civilizations_1.default)(playerResearch
    .filter((research) => research.completed(AdvanceType))
    .map((research) => research.player())
    .filter((other) => interactions
    .getByPlayers(player, other)
    .some((interaction) => interaction instanceof Interactions_1.Contact)), rules).length;
/** Gives `player`, once, all that `entry`'s Wonder brings and enough others know: what they knew before it was built. */
const learnShared = (player, { building, obsoleteWith, sharedAdvances }, game) => {
    const research = game.playerResearch.getByPlayer(player);
    if ((0, isBarbarian_1.default)(player) ||
        research.completed(obsoleteWith) ||
        !game.wonders
            .getByPlayer(player)
            .some((wonder) => wonder instanceof building && (0, isStanding_1.default)(wonder))) {
        return;
    }
    game.advances
        .entries()
        .filter((advance) => !research.completed(advance) &&
        knownBy(advance, player, game) >= sharedAdvances)
        .forEach((advance) => research.addAdvance(advance));
};
/** The same at the start of each of its owner's turns: for one just built, or just taken with its city. */
const sharedAtTurnStart = (table, game) => table
    .filter(({ sharedAdvances }) => sharedAdvances !== undefined)
    .map((entry) => new TurnStart_1.default(`civ3-wonder:player/turn-start/${entry.building.name}`, new Effect_1.default((player) => learnShared(player, entry, game))));
exports.sharedAtTurnStart = sharedAtTurnStart;
/**
 * What an advance does to the Wonders in `table`: it ends some for the player that learns it, who is told; and a player
 *  with the Great Library is given any that enough others it has met know.
 */
const getRules = (table, game) => [
    new Complete_1.default('civ3-wonder:player/research-complete/obsolete', new Effect_1.default((playerResearch, advance) => game.wonders
        .getByPlayer(playerResearch.player())
        .filter((wonder) => (0, isStanding_1.default)(wonder) &&
        table.some(({ building, obsoleteWith }) => obsoleteWith !== undefined &&
            advance instanceof obsoleteWith &&
            wonder instanceof building))
        .forEach((wonder) => game.rules.process(Obsolete_1.default, wonder, wonder.city())))),
    ...table
        .filter(({ sharedAdvances }) => sharedAdvances !== undefined)
        .map(({ building, obsoleteWith, sharedAdvances }) => new Complete_1.default(`civ3-wonder:player/research-complete/${building.name}`, new Effect_1.default((playerResearch, advance) => game.wonders
        .filter((wonder) => wonder instanceof building && (0, isStanding_1.default)(wonder))
        .map((wonder) => game.playerResearch.getByPlayer(wonder.city().player()))
        .filter((research) => !(0, isBarbarian_1.default)(research.player()) &&
        !research.completed(obsoleteWith) &&
        !research.completed(advance.sourceClass()) &&
        knownBy(advance.sourceClass(), research.player(), game) >=
            sharedAdvances)
        .forEach((research) => research.addAdvance(advance.sourceClass()))), new Description_1.default({
        type: 'shared_advances',
        subject: building,
        value: sharedAdvances,
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=research-complete.js.map