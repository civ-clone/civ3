import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** How many advances a person may still choose for nothing: kept, so that a saved game asks them again. */
export declare class OwedAdvance extends DataObject {
    private _count;
    private _player;
    constructor(player: Player, count: number);
    count(): number;
    player(): Player;
    set(count: number): void;
}
/** Who is owed any. */
export declare const owedAdvances: import("@civ-clone/core-game/Extension").Extension<EntityRegistry<OwedAdvance>>;
export default OwedAdvance;
