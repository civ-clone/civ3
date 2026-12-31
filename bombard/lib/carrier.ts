import { Game } from '@civ-clone/core-game';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import { NavalTransport } from '../../unit/Types';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** The ship on `to` with room for `unit`, or `null`. */
export const carrierFor = (
  unit: Unit,
  to: Tile,
  { units }: Pick<Game, 'units'>
): ITransport | null =>
  (units
    .getByTile(to)
    .find(
      (other: Unit): boolean =>
        other instanceof NavalTransport &&
        other.player() === unit.player() &&
        other.hasCapacity() &&
        other.canStow(unit)
    ) as unknown as ITransport | undefined) ?? null;

export default carrierFor;
