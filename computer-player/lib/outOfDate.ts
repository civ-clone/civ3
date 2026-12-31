import Civilization from '@civ-clone/core-civilization/Civilization';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../../unit/unitTable';
import { upgradeFor } from '../../unit/lib/civilizationUnits';

/** Whether `unit`'s player has learnt to make what it upgrades to, whether or not they have the resources for it. */
export const isOutOfDate = (
  unit: Unit,
  { playerResearch }: Pick<Game, 'playerResearch'>
): boolean => {
  const Next = upgradeFor(
      unit.sourceClass<typeof Unit>(),
      unit.player().civilization().constructor as typeof Civilization
    ),
    advance = Next === null ? undefined : unitEntry(Next)?.advance;

  return (
    advance !== undefined &&
    playerResearch.getByPlayer(unit.player()).completed(advance)
  );
};

export default isOutOfDate;
