import Moved from '@civ-clone/core-unit/Rules/Moved';
import { Move } from '../unit/Actions';

/** A unit put off somebody's land at once, however far that is, and whatever it is carrying with it. It moves no more this turn. */
export class Withdrawal extends Move {
  perform(): boolean {
    const unit = this.unit();

    unit.setBusy();
    unit.setTile(this.to());
    unit.moves().set(0);
    unit.setActive(false);

    this.ruleRegistry().process(Moved, unit, this);

    return true;
  }
}

export default Withdrawal;
