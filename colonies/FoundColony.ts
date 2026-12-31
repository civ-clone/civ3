import Action from '@civ-clone/core-unit/Action';
import Colony from './Colony';

/** Workers settle where they stand, for good, to bring in what is there. */
export class FoundColony extends Action {
  perform(): void {
    const workers = this.unit();

    new Colony(this.from(), workers.player(), this.ruleRegistry());
    workers.destroy();
  }
}

export default FoundColony;
