import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Tile from '@civ-clone/core-world/Tile';
/** A tile whose forest has given its shields: one planted there again gives none. */
export declare class ClearedForest extends DataObject {
    private _tile;
    constructor(tile: Tile);
    tile(): Tile;
}
export declare class ClearedForestRegistry extends EntityRegistry<ClearedForest> {
    private _byTile;
    constructor();
    has(tile: Tile): boolean;
}
/** Saved with the game. */
export declare const clearedForests: import("@civ-clone/core-game/Extension").Extension<ClearedForestRegistry>;
export default ClearedForest;
