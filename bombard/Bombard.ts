import Action from '@civ-clone/core-unit/Action';
import Bombarded from './Rules/Bombarded';
import Patrolling from './Patrolling';
import Moved from '@civ-clone/core-unit/Rules/Moved';

/** Fires on a tile, from up to the unit's range away. It stays where it is. */
export class Bombard extends Action {
  perform(): void {
    const unit = this.unit(),
      moves = unit.moves();

    // It is on other orders now.
    if (unit.busy() instanceof Patrolling) {
      unit.setBusy();
    }

    moves.subtract(Math.min(1, moves.value()), this.constructor.name);

    this.ruleRegistry().process(Bombarded, unit, this.to(), this);

    if (!unit.destroyed()) {
      this.ruleRegistry().process(Moved, unit, this);
    }
  }
}

export default Bombard;
