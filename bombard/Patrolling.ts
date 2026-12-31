import Busy from '@civ-clone/core-unit/Rules/Busy';
import { instance as busyRegistryInstance } from '@civ-clone/core-unit/BusyRegistry';

/** What an aircraft on air superiority is doing, until it is given other orders. */
export class Patrolling extends Busy {}

// So that one saved on patrol is still on it when the save is loaded.
busyRegistryInstance.register(Patrolling, () => new Patrolling());

export default Patrolling;
