"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const DealRuns_1 = require("@civ-clone/core-deal/Rules/DealRuns");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const EmbargoTerm_1 = require("@civ-clone/base-deal-term-embargo/EmbargoTerm");
/**
 * An embargo on somebody is no war, and is told of as it is signed. What it stops is in `resources/lib/lending`, and what
 *  they think of it in `lib/attitude`.
 */
const getRules = (game) => [
    new DealRuns_1.default('civ3-diplomacy:deal/runs/embargo-told', new Effect_1.default((deal) => {
        const term = deal
            .terms()
            .find((term) => term instanceof EmbargoTerm_1.default);
        if (term !== undefined) {
            game.engine.emit('player:embargoed', deal.by(), deal.other(), term.against());
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=embargo.js.map