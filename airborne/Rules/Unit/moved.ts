import { canJump, helicopterFor, lifts } from '../../lib/drops';
import { Airlift } from '@civ-clone/base-unit-action-airlift/Airlift';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import { Paradrop } from '@civ-clone/base-unit-action-paradrop/Paradrop';
import Unit from '@civ-clone/core-unit/Unit';
import stepsBetween from '../../../unit/lib/steps';

/** One that is dropped does no more that turn, and the Helicopter that took it, if one did, has room for one less. */
export const getRules = (game: Game): Moved[] => [
  // Whoever is flown off a ship is aboard it no longer.
  new Moved(
    'civ3-airborne:unit/moved/off-ship',
    new Criterion(
      (unit: Unit, action: Action): boolean =>
        action instanceof Paradrop || action instanceof Airlift
    ),
    new Criterion((unit: Unit): boolean => game.transports.hasUnit(unit)),
    new Effect((unit: Unit): void => {
      game.transports.getByUnit(unit).transport().unload(unit);

      if (unit.busy() instanceof Stowed) {
        unit.setBusy();
      }
    })
  ),
  new Moved(
    'civ3-airborne:unit/moved/dropped',
    new Criterion(
      (unit: Unit, action: Action): boolean => action instanceof Paradrop
    ),
    new Effect((unit: Unit, action: Action): void => {
      const from = action.from(),
        distance = stepsBetween(from, action.to());

      if (!canJump(unit, from, distance, game)) {
        const helicopter = helicopterFor(unit, from, distance, game);

        if (helicopter !== null) {
          lifts.add(helicopter, game);
        }
      }

      unit.moves().set(0);
      unit.setActive(false);
    })
  ),
];

export default getRules;
