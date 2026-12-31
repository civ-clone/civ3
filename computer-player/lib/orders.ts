import { GoTo, Move } from '../../unit/Actions';
import Action from '@civ-clone/core-unit/Action';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

export type OrderType = new (...args: any[]) => Action;

const stateOf = (unit: Unit): unknown[] => [
  unit.tile(),
  unit.moves().value(),
  unit.active(),
  unit.busy(),
  unit.destroyed(),
];

/** Gives `unit` an order, and says whether it changed anything: one that did nothing would be given again and again. */
export const order = (unit: Unit, to: Tile, Type: OrderType): boolean => {
  const action = unit
    .actions(to)
    .find((candidate) => candidate instanceof Type);

  if (action === undefined) {
    return false;
  }

  const before = stateOf(unit);

  unit.action(action);

  return stateOf(unit).some((value, index) => value !== before[index]);
};

/** Sends `unit` to `to`. Nobody is offered a journey to the next tile, only the step. */
export const goTo = (unit: Unit, to: Tile): boolean =>
  order(unit, to, unit.tile().isNeighbourOf(to) ? Move : GoTo);
