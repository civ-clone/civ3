import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Tile from '@civ-clone/core-world/Tile';
/** How many turns a volcano smokes before it erupts: no source has the number, so this is ours. */
export declare const SMOKING_TURNS = 2;
/** A volcano that is about to erupt, for whoever lives near it to see. */
export declare class SmokingVolcano extends DataObject {
    private _tile;
    private _turnsLeft;
    constructor(tile: Tile);
    tile(): Tile;
    turnsLeft(): number;
    pass(): void;
}
/** Saved with the game. */
export declare const smokingVolcanoes: import("@civ-clone/core-game").Extension<EntityRegistry<SmokingVolcano>>;
export default SmokingVolcano;
