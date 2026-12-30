import { StrengthGame, defenceBonuses } from '../Rules/Unit/strength';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Unit from '@civ-clone/core-unit/Unit';

export type DefenceBonus = {
  /** All of them together. */
  multiplier: number;
  sources: { name: string; multiplier: number }[];
};

/** What the unit's defence is multiplied by where it stands, from the rule its battles use, or `null` for nothing. */
export const getAdditionalData = (game: StrengthGame): AdditionalData[] => [
  new AdditionalData(
    Unit,
    'defenceBonus',
    (unit: Unit): DefenceBonus | null => {
      const bonuses = defenceBonuses(unit, null, game);

      return bonuses.length === 0
        ? null
        : {
            multiplier:
              1 +
              bonuses.reduce((total, [, percent]) => total + percent, 0) / 100,
            sources: bonuses.map(([name, percent]) => ({
              name,
              multiplier: 1 + percent / 100,
            })),
          };
    }
  ),
];

export default getAdditionalData;
