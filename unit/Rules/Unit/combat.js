"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.promotionChance = void 0;
const Yields_1 = require("@civ-clone/core-unit/Yields");
const UnitImprovements_1 = require("../../UnitImprovements");
const Units_1 = require("../../Units");
const rank_1 = require("../../lib/rank");
const battles_1 = require("../../lib/battles");
const CombatResolver_1 = require("@civ-clone/core-unit/Rules/CombatResolver");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Defeated_1 = require("@civ-clone/core-unit/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const freeShots_1 = require("../../../bombard/lib/freeShots");
const retreat_1 = require("../../lib/retreat");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
const rounds_1 = require("../../lib/rounds");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const hasCivilizationTrait_1 = require("../../../civilization/lib/hasCivilizationTrait");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const veteranPromotionRules_1 = require("@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules");
const unitTable_1 = require("../../unitTable");
/** How likely `winner` is to be promoted for beating `loser`. */
const promotionChance = (winner, loser, game) => rank_1.promotionChances[(0, rank_1.rankOf)(winner, game)] *
    ((0, isBarbarian_1.default)(loser.player()) ? 1 / 2 : 1) *
    ((0, hasCivilizationTrait_1.default)(winner.player(), 'militaristic') ? 2 : 1);
exports.promotionChance = promotionChance;
/** Battles fought a round at a time, the hit points each rank has, and the ranks winning earns. */
const getRules = (game) => [
    new Yield_1.Yield('civ3-unit:unit/yield/hit-points', new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_1.HitPoints), new Effect_1.default((unit, unitYield) => {
        var _a, _b;
        return unitYield.set(rank_1.rankHitPoints[(0, rank_1.rankOf)(unit, game)] +
            ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.extraHitPoints) !== null && _b !== void 0 ? _b : 0));
    })),
    // A lost round costs a hit point, whoever wins it. `fight` doesn't ask, but whoever weighs an attack beforehand does:
    //  without it the computer players take every one for hopeless.
    new Yield_1.Yield('civ3-unit:unit/yield/firepower', new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_1.Firepower), new Effect_1.default((unit, unitYield) => unitYield.set(1))),
    new CombatResolver_1.default('civ3-unit:unit/combat-resolver/rounds', new Effect_1.default(
    // The moves an attacker has left make no difference to how it fights.
    (attacker, defender, attack, defence, power, random) => {
        const shot = (0, freeShots_1.freeShot)(attacker, defender, game), haven = (0, retreat_1.refuge)(defender, attacker.tile(), game), { attackerWon, attackerDamage, defenderDamage, gotAway } = (0, rounds_1.default)({
            strength: attack.value(),
            hitPoints: attacker.hitPoints()[0] - shot,
        }, {
            strength: defence.value(),
            hitPoints: defender.hitPoints()[0],
        }, random, {
            attacker: (0, retreat_1.retreatChance)(attacker, defender, game),
            defender: haven === null ? 0 : (0, retreat_1.retreatChance)(defender, attacker, game),
        });
        return {
            winner: attackerWon ? attacker : defender,
            loser: attackerWon ? defender : attacker,
            attackerDamage: attackerDamage + shot,
            defenderDamage,
            ...(gotAway
                ? { retreat: attackerWon ? haven : attacker.tile() }
                : {}),
        };
    })),
    new Defeated_1.default('civ3-unit:unit/defeated/promotion', 
    // Before anything else is made of the win.
    new High_1.default(), new Criterion_1.default((loser, winner, action) => winner instanceof Unit_1.default &&
        !winner.destroyed() &&
        // An army has its members' ranks, and none of its own.
        !(winner instanceof Units_1.ArmyUnit) &&
        (0, veteranPromotionRules_1.isBattle)(loser, winner, action)), new Effect_1.default((loser, winner) => {
        const rank = (0, rank_1.rankOf)(winner, game), chance = (0, exports.promotionChance)(winner, loser, game);
        battles_1.wins.add(winner, game);
        // A second win in one turn is sure to bring it, for one that can be promoted at all.
        if (chance === 0 || (battles_1.wins.of(winner, game) < 2 && game.rng() >= chance)) {
            return;
        }
        // The next is as hard to earn as this was.
        battles_1.wins.forget(winner, game);
        // Up from a conscript is only to lose what made it one.
        if (rank === rank_1.CONSCRIPT) {
            game.unitImprovements.unregister(...game.unitImprovements
                .getByUnit(winner)
                .filter((improvement) => improvement instanceof UnitImprovements_1.Conscript));
            return;
        }
        (0, promotions_1.grantPromotion)(winner, rank === rank_1.REGULAR ? UnitImprovements_1.Veteran : UnitImprovements_1.Elite, 'battle', {
            ruleRegistry: game.rules,
            unitImprovementRegistry: game.unitImprovements,
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=combat.js.map