import BaseSleep from '@civ-clone/base-unit-action-sleep/Sleep';
import { Land as LandUnit } from '../Types';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { isA } from '@civ-clone/core-unit/traits';

export const isLandUnitAtSea = (
  unit: Unit,
  tile: Tile = unit.tile()
): boolean => isA(unit, LandUnit) && !tile.isLand();

export const restow = (unit: Unit): void => {
  unit.setActive(false);
  unit.setBusy(new Stowed());
};

export class Sleep extends BaseSleep {
  perform(): void {
    this.unit().moves().set(0);

    restow(this.unit());
  }
}

export default Sleep;
