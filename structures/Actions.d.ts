import Action from '@civ-clone/core-unit/Action';
import Structure from './Structure';
/** Workers put up a structure where they stand, and are used up. */
export declare abstract class BuildStructure extends Action {
    abstract structure(): typeof Structure;
    perform(): void;
}
export declare class BuildAirfield extends BuildStructure {
    structure(): typeof Structure;
}
export declare class BuildOutpost extends BuildStructure {
    structure(): typeof Structure;
}
export declare class BuildRadarTower extends BuildStructure {
    structure(): typeof Structure;
}
