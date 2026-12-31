import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
/** The era that two civilizations had reached when the barbarians last looked. */
export declare class Uprising extends DataObject {
    private _era;
    constructor(era: number);
    era(): number;
    set(era: number): void;
}
/** One in each game, once there is any. */
export declare const uprisings: import("@civ-clone/core-game/Extension").Extension<EntityRegistry<Uprising>>;
export default Uprising;
