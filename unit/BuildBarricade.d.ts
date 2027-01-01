import Busy from '@civ-clone/core-unit/Rules/Busy';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
export declare class BuildingBarricade extends Busy {
}
/** Turns the Fortress on the unit's own tile into a Barricade, as `BuildFortress` builds a Fortress. */
export declare class BuildBarricade extends DelayedAction {
    perform(): void;
    static complete(action: BuildBarricade): void;
}
export default BuildBarricade;
