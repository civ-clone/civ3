import Action from '@civ-clone/core-unit/Action';
import Patrolling from './Patrolling';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Reconnoitred from './Rules/Reconnoitred';

/** Flies over a tile to see what is there, and back to where it is based. */
export class Reconnaissance extends Action {
  perform(): void {
    const unit = this.unit();

    // It is on other orders now.
    if (unit.busy() instanceof Patrolling) {
      unit.setBusy();
    }

    unit.moves().set(0);

    this.ruleRegistry().process(Reconnoitred, unit, this.to(), this);

    if (!unit.destroyed()) {
      this.ruleRegistry().process(Moved, unit, this);
    }
  }
}

export default Reconnaissance;
