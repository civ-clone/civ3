import Action from '@civ-clone/core-unit/Action';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Patrolling from './Patrolling';

/** Keeps an aircraft ready to meet others that come to bomb what is near it. */
export class AirSuperiority extends Action {
  perform(): void {
    const unit = this.unit();

    unit.setBusy(new Patrolling());
    unit.moves().set(0);
    unit.setActive(false);

    this.ruleRegistry().process(Moved, unit, this);
  }
}

export default AirSuperiority;
