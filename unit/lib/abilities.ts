import { UnitAbility, unitEntry } from '../unitTable';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { armyMembers } from '../ArmyMembers';
import { ArmyUnit } from '../Units';

/**
 * Whether `unit` can do `ability`. An army can do what armies do, and what every one of its members can; only wheels are
 *  as much trouble to it under one of them as under all.
 */
export const hasAbility = (
  unit: Unit,
  ability: UnitAbility,
  game: Pick<Game, 'extension'>
): boolean => {
  if (unitEntry(unit)?.abilities?.includes(ability)) {
    return true;
  }

  if (!(unit instanceof ArmyUnit)) {
    return false;
  }

  const able = (
    game.extension(armyMembers).getByArmy(unit)?.entries() ?? []
  ).map(({ entry }) => entry.abilities?.includes(ability) ?? false);

  return ability === 'wheeled'
    ? able.includes(true)
    : able.length > 0 && !able.includes(false);
};

export default hasAbility;
