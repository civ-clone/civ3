"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Complete_1 = require("@civ-clone/core-science/Rules/Complete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Obsolete_1 = require("@civ-clone/core-wonder/Rules/Obsolete");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isStanding_1 = require("@civ-clone/base-wonder/lib/isStanding");
/**
 * What an advance does to the Wonders in `table`: it ends some for the player that learns it, who is told; and a player
 *  with the Great Library is given any that enough other civilizations know.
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
        .map(({ building, obsoleteWith, sharedAdvances }) => new Complete_1.default(`civ3-wonder:player/research-complete/${building.name}`, new Criterion_1.default((playerResearch, advance) => game.playerResearch.filter((known) => !(0, isBarbarian_1.default)(known.player()) &&
        known.completed(advance.sourceClass())).length >= sharedAdvances), new Effect_1.default((playerResearch, advance) => game.wonders
        .filter((wonder) => wonder instanceof building && (0, isStanding_1.default)(wonder))
        .map((wonder) => game.playerResearch.getByPlayer(wonder.city().player()))
        .filter((research) => !(0, isBarbarian_1.default)(research.player()) &&
        !research.completed(obsoleteWith) &&
        !research.completed(advance.sourceClass()))
        .forEach((research) => research.addAdvance(advance.sourceClass()))), new Description_1.default({
        type: 'shared_advances',
        subject: building,
        value: sharedAdvances,
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=research-complete.js.map