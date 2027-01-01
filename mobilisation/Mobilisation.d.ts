import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** A civilization that has turned everything to making war, and the turn it did. */
export declare class Mobilisation extends DataObject {
    private _player;
    private _since;
    constructor(player: Player, since: number);
    player(): Player;
    since(): number;
}
export declare class MobilisationRegistry extends EntityRegistry<Mobilisation> {
    private _byPlayer;
    constructor();
    getByPlayer(player: Player): Mobilisation | null;
}
export declare const mobilisations: import("@civ-clone/core-game/Extension").Extension<MobilisationRegistry>;
export default Mobilisation;
