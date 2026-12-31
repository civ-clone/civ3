import Action from '@civ-clone/core-unit/Action';
import Effect from '@civ-clone/core-rule/Effect';
import { Fortified } from '../../UnitImprovements';
import { Game } from '@civ-clone/core-game';
import { Retreated } from '@civ-clone/base-unit-action-attack/Attack';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** One that got away isn't dug in any more, and sees what is around where it went. */
export const getRules = ({
  engine,
  unitImprovements,
}: Pick<Game, 'engine' | 'unitImprovements'>): Retreated[] => [
  new Retreated(
    'civ3-unit:unit/retreated/arrive',
    new Effect((unit: Unit, from: Unit, to: Tile, action: Action): void => {
      if (action.unit() !== unit) {
        unitImprovements
          .getByUnit(unit)
          .filter((improvement) => improvement instanceof Fortified)
          .forEach((improvement) => unitImprovements.unregister(improvement));
        unit.setBusy();
        unit.applyVisibility();
      }

      engine.emit('unit:retreated', unit, from, to);
    })
  ),
];

export default getRules;
