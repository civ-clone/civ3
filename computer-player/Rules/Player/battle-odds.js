"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const BattleOdds_1 = require("@civ-clone/base-strategy-ai/Rules/BattleOdds");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const rounds_1 = require("../../../unit/lib/rounds");
const nationality_1 = require("../../../unit/lib/nationality");
const enemies_1 = require("../../../bombard/lib/enemies");
/**
 * How a computer player sees a battle: the odds this game's rounds give, whatever moves the attacker has left. The shared ones are
 *  Civilization II's, and go by a firepower that nothing has here, so they'd be none at all.
 */
const getRules = (game) => [
    new BattleOdds_1.default('civ3-computer-player:unit/battle-odds/at-peace', new High_1.default(), 
    // A Privateer could, with nobody the wiser, but the shared computer players don't weigh whom they'd wrong. Ours.
    new Criterion_1.default((attacker, defender) => (0, nationality_1.hidesNationality)(attacker) &&
        !(0, enemies_1.default)(attacker.player(), defender.player(), game)), new Effect_1.default(() => 0)),
    new BattleOdds_1.default('civ3-computer-player:unit/battle-odds/rounds', new Effect_1.default((attacker, defender, attack, defence) => (0, rounds_1.battleOdds)({ strength: attack.value(), hitPoints: attacker.hitPoints()[0] }, { strength: defence.value(), hitPoints: defender.hitPoints()[0] }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=battle-odds.js.map