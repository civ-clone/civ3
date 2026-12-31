import Barricade from '../world/Barricade';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import { BusyContext } from '@civ-clone/core-unit/BusyRegistry';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
import Unit from '@civ-clone/core-unit/Unit';
import registerDelayedAction from '@civ-clone/core-unit/registerDelayedAction';

const COMPLETE = 'civ3-unit:build-barricade:complete';

export class BuildingBarricade extends Busy {}

/** Turns the Fortress on the unit's own tile into a Barricade, as `BuildFortress` builds a Fortress. */
export class BuildBarricade extends DelayedAction {
  perform(): void {
    const [cost]: number[] = this.ruleRegistry()
      .process(MovementCost, this.unit(), this)
      .sort((a: number, b: number): number => b - a);

    super.perform(cost || 0, COMPLETE, BuildingBarricade);

    this.ruleRegistry().process(Moved, this.unit(), this);
  }

  static complete(action: BuildBarricade): void {
    new Barricade(action.from(), action.ruleRegistry());
  }
}

registerDelayedAction({
  BusyRule: BuildingBarricade,
  handler: COMPLETE,
  // Built from the game the unit is loaded into, so that finishing after a load writes where that game looks.
  action: (unit: Unit, context: BusyContext) =>
    new BuildBarricade(
      unit.tile(),
      unit.tile(),
      unit,
      context.rules,
      context.turn,
      context.pendingEffects
    ),
  complete: (unit, pendingEffect, action) => BuildBarricade.complete(action),
});

export default BuildBarricade;
