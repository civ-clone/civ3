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
export declare const roundChance: (attack: number, defence: number) => number;
/** Fights a battle a round at a time, each costing its loser a hit point, until one side has none left. */
export declare const fight: (
  attacker: Fighter,
  defender: Fighter,
  random: () => number
) => Fought;
/** How likely the attacker is to win the battle: that the defender's hit points run out before its own. */
export declare const battleOdds: (
  attacker: Fighter,
  defender: Fighter
) => number;
export default fight;
