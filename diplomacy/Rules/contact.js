"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const ContactTerm_1 = require("@civ-clone/base-deal-term-contact/ContactTerm");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Advances_1 = require("../../science/Advances");
const TermAvailable_1 = require("@civ-clone/core-deal/Rules/TermAvailable");
/** Communications with somebody can be part of a deal once either civilization has Printing Press. */
const getRules = (game) => [
    new TermAvailable_1.default('civ3-diplomacy:term/available/contact', new Criterion_1.default((term) => term instanceof ContactTerm_1.default), new Effect_1.default((term) => [term.from(), term.to()].some((player) => {
        var _a, _b;
        return (_b = (_a = game.playerResearch
            .getBy('player', player)[0]) === null || _a === void 0 ? void 0 : _a.completed(Advances_1.PrintingPress)) !== null && _b !== void 0 ? _b : false;
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=contact.js.map