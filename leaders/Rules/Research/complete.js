"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Complete_1 = require("@civ-clone/core-science/Rules/Complete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Units_1 = require("../../../unit/Units");
const flips_1 = require("../../../culture/lib/flips");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const chances_1 = require("../../lib/chances");
/** The first in the world to learn an advance sometimes has a scientific leader for it, in their capital. */
const getRules = (game) => {
    const homeOf = (player) => {
        var _a, _b;
        return (_b = (_a = (0, flips_1.capitalOf)(player, game)) !== null && _a !== void 0 ? _a : game.cities.getByPlayer(player).find((city) => !city.destroyed())) !== null && _b !== void 0 ? _b : null;
    };
    return [
        new Complete_1.default('civ3-leaders:research/complete/scientific-leader', new Priorities_1.Low(), new Criterion_1.default((research, advance) => !(0, isBarbarian_1.default)(research.player()) &&
            homeOf(research.player()) !== null &&
            !game.playerResearch.some((other) => other !== research &&
                other.completed(advance.sourceClass()))), new Effect_1.default((research) => {
            const player = research.player();
            if (game.rng() >= (0, chances_1.scientificLeaderChance)(player)) {
                return;
            }
            const leader = new Units_1.ScientificLeader(null, player, homeOf(player).tile(), game.rules);
            game.engine.emit('unit:leader', leader, null);
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=complete.js.map