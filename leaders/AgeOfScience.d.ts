import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** How long one lasts, in turns, and what it adds to its player's research, in percent. */
export declare const AGE_OF_SCIENCE_TURNS = 20;
export declare const AGE_OF_SCIENCE_PERCENT = 25;
/** The age a scientific leader starts for their own people. */
export declare class AgeOfScience extends DataObject {
    private _player;
    private _turnsLeft;
    constructor(player: Player);
    player(): Player;
    turnsLeft(): number;
    pass(): void;
}
export declare class AgeOfScienceRegistry extends EntityRegistry<AgeOfScience> {
    private _byPlayer;
    constructor();
    getByPlayer(player: Player): AgeOfScience | null;
}
/** Saved with the game. */
export declare const agesOfScience: import("@civ-clone/core-game/Extension").Extension<AgeOfScienceRegistry>;
export default AgeOfScience;
