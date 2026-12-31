"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const era_1 = require("../../lib/era");
const Complete_1 = require("@civ-clone/core-science/Rules/Complete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Advances_1 = require("../../Advances");
const hasCivilizationTrait_1 = require("../../../civilization/lib/hasCivilizationTrait");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const freeAdvance_1 = require("../../lib/freeAdvance");
/** The advances that come with learning another: a Scientific civilization's as it enters an era, and Philosophy's. */
const getRules = (game) => [
    new Complete_1.default('civ3-science:research/complete/new-era', new Priorities_1.Low(), new Criterion_1.default((research) => (0, hasCivilizationTrait_1.default)(research.player(), 'scientific')), new Effect_1.default((research, advance) => {
        const known = research
            .complete()
            .map((each) => each.sourceClass()), now = (0, era_1.eraWith)(known), before = (0, era_1.eraWith)(known.filter((each) => each !== advance.sourceClass()));
        if (now > before) {
            (0, freeAdvance_1.default)(game, research, 1, (each) => (0, era_1.eraOf)(each) === now);
        }
    })),
    // For the first to learn it.
    new Complete_1.default('civ3-science:research/complete/philosophy', new Priorities_1.Low(), new Criterion_1.default((research, advance) => advance instanceof Advances_1.Philosophy &&
        !game.playerResearch.some((other) => other !== research && other.completed(Advances_1.Philosophy))), new Effect_1.default((research) => (0, freeAdvance_1.default)(game, research))),
    // What a person was owed when the game was saved.
    new TurnStart_1.default('civ3-science:player/turn-start/owed-advances', new Effect_1.default((player) => {
        (0, freeAdvance_1.askForOwed)(game, player).catch(console.error);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=free-advances.js.map