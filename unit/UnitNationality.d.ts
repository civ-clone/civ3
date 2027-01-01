import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
/** Whose people a unit is of, where that isn't its owner's: one that was captured stays what it was. */
export declare class UnitNationality extends DataObject {
    private _nation;
    private _unit;
    constructor(unit: Unit, nation: Player);
    nation(): Player;
    unit(): Unit;
}
export declare class UnitNationalityRegistry extends EntityRegistry<UnitNationality> {
    private _byUnit;
    constructor();
    getByUnit(unit: Unit): UnitNationality | null;
}
/** Saved with the game. */
export declare const unitNationalities: import("@civ-clone/core-game/Extension").Extension<UnitNationalityRegistry>;
export default UnitNationality;
