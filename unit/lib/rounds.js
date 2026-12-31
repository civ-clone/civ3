"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.battleOdds = exports.fight = exports.roundChance = void 0;
/** How likely the attacker is to win a round: its share of the two strengths. */
const roundChance = (attack, defence) => attack <= 0 ? 0 : attack / (attack + Math.max(0, defence));
exports.roundChance = roundChance;
/**
 * Fights a battle a round at a time, each costing its loser a hit point, until one side has none left, or gets away.
 *  A side has one chance to, as it comes down to its last hit point, while the other has more than that.
 */
const fight = (attacker, defender, random, retreats = { attacker: 0, defender: 0 }) => {
    const chance = (0, exports.roundChance)(attacker.strength, defender.strength);
    let attackerDamage = 0, defenderDamage = 0;
    while (attackerDamage < attacker.hitPoints &&
        defenderDamage < defender.hitPoints) {
        const attackerWon = random() < chance;
        if (attackerWon) {
            defenderDamage++;
        }
        else {
            attackerDamage++;
        }
        const left = [
            attacker.hitPoints - attackerDamage,
            defender.hitPoints - defenderDamage,
        ], [winnerLeft, loserLeft] = attackerWon ? left : left.reverse(), flight = attackerWon ? retreats.defender : retreats.attacker;
        if (loserLeft === 1 && winnerLeft > 1 && flight > 0 && random() < flight) {
            return { attackerWon, attackerDamage, defenderDamage, gotAway: true };
        }
    }
    return {
        attackerWon: attackerDamage < attacker.hitPoints,
        attackerDamage,
        defenderDamage,
    };
};
exports.fight = fight;
/** How likely the attacker is to win the battle: that the defender's hit points run out before its own. */
const battleOdds = (attacker, defender) => {
    const chance = (0, exports.roundChance)(attacker.strength, defender.strength);
    let odds = 0, 
    // The chance of having won every round needed, and lost `lost` on the way.
    term = Math.pow(chance, defender.hitPoints);
    for (let lost = 0; lost < attacker.hitPoints; lost++) {
        odds += term;
        term *= ((defender.hitPoints + lost) / (lost + 1)) * (1 - chance);
    }
    return odds;
};
exports.battleOdds = battleOdds;
exports.default = exports.fight;
//# sourceMappingURL=rounds.js.map