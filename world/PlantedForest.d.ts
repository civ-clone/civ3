import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Tile from '@civ-clone/core-world/Tile';
/** A forest that was planted, and the name of the terrain it was planted on, with whether it had a shield: what is there
 *  again once it's cleared. */
export declare class PlantedForest extends DataObject {
    private _shield;
    private _tile;
    private _terrain;
    constructor(tile: Tile, terrain: string, shield: boolean);
    shield(): boolean;
    terrain(): string;
    tile(): Tile;
}
export declare class PlantedForestRegistry extends EntityRegistry<PlantedForest> {
    private _byTile;
    constructor();
    on(tile: Tile): PlantedForest | null;
}
/** Saved with the game. */
export declare const plantedForests: import("@civ-clone/core-game/Extension").Extension<PlantedForestRegistry>;
export default PlantedForest;
