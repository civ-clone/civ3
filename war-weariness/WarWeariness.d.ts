import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** How weary `player`'s people are of war with `rival`, in points: fewer than none while they're rallied to it. */
export declare class WarWeariness extends DataObject {
    private _player;
    private _points;
    private _rival;
    constructor(player: Player, rival: Player);
    add(points: number): void;
    player(): Player;
    points(): number;
    rival(): Player;
    set(points: number): void;
}
export declare class WarWearinessRegistry extends EntityRegistry<WarWeariness> {
    private _byPlayer;
    constructor();
    getByPlayer(player: Player): WarWeariness[];
    /** `player`'s with `rival`, made the first time it is asked for: only to add to, as one made is saved. */
    between(player: Player, rival: Player): WarWeariness;
}
/** How weary each civilization's people are of each war, saved with the game. */
export declare const warWeariness: import("@civ-clone/core-game/Extension").Extension<WarWearinessRegistry>;
export default WarWeariness;
