import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/**
 * What another civilization has left in a city it once held: how many of its citizens are still of that nationality,
 *  how many of those resist, how much culture it gathered there, and from when to when the city was last its own.
 */
export declare class Foreigners extends DataObject {
    private _citizens;
    private _city;
    private _culture;
    private _held;
    private _lostOn;
    private _player;
    private _resisting;
    constructor(city: City, player: Player);
    citizens(): number;
    city(): City;
    culture(): number;
    /** For how many turns the city was `player`'s, when they lost it. */
    held(): number;
    /** The turn they lost it. */
    lostOn(): number;
    player(): Player;
    resisting(): number;
    setCitizens(citizens: number): void;
    setCulture(culture: number): void;
    setLost(turn: number, held: number): void;
    setResisting(resisting: number): void;
}
export declare class ForeignersRegistry extends EntityRegistry<Foreigners> {
    private _byCity;
    constructor();
    getByCity(city: City): Foreigners[];
    of(city: City, player: Player): Foreigners | null;
    /** What `player` has in `city`, made the first time it is asked for: only to add to, as one made is saved. */
    forPlayer(city: City, player: Player): Foreigners;
}
export declare const foreigners: import("@civ-clone/core-game/Extension").Extension<ForeignersRegistry>;
export default Foreigners;
