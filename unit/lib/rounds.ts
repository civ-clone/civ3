/** One side of a battle: its strength with every bonus in it, and the hit points it has left. */
export interface Fighter {
  strength: number;
  hitPoints: number;
}

export interface Fought {
  attackerWon: boolean;
  /** What each side lost. */
  attackerDamage: number;
  defenderDamage: number;
}

/** How likely the attacker is to win a round: its share of the two strengths. */
export const roundChance = (attack: number, defence: number): number =>
  attack <= 0 ? 0 : attack / (attack + Math.max(0, defence));

/** Fights a battle a round at a time, each costing its loser a hit point, until one side has none left. */
export const fight = (
  attacker: Fighter,
  defender: Fighter,
  random: () => number
): Fought => {
  const chance = roundChance(attacker.strength, defender.strength);

  let attackerDamage = 0,
    defenderDamage = 0;

  while (
    attackerDamage < attacker.hitPoints &&
    defenderDamage < defender.hitPoints
  ) {
    if (random() < chance) {
      defenderDamage++;
    } else {
      attackerDamage++;
    }
  }

  return {
    attackerWon: attackerDamage < attacker.hitPoints,
    attackerDamage,
    defenderDamage,
  };
};

/** How likely the attacker is to win the battle: that the defender's hit points run out before its own. */
export const battleOdds = (attacker: Fighter, defender: Fighter): number => {
  const chance = roundChance(attacker.strength, defender.strength);

  let odds = 0,
    // The chance of having won every round needed, and lost `lost` on the way.
    term = Math.pow(chance, defender.hitPoints);

  for (let lost = 0; lost < attacker.hitPoints; lost++) {
    odds += term;
    term *= ((defender.hitPoints + lost) / (lost + 1)) * (1 - chance);
  }

  return odds;
};

export default fight;
