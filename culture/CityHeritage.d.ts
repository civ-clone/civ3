import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import Player from '@civ-clone/core-player/Player';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
/**
 * What a city's owner has built there themself, and in which year: only that makes culture for them, and twice as much
 *  once it is old. A city that changes hands starts afresh.
 */
export declare class CityHeritage extends DataObject {
    private _built;
    private _city;
    private _foundedOn;
    private _takenFrom;
    private _takenOn;
    constructor(city: City, foundedOn?: number);
    /** The year `building`, by its class's name, was built here by the city's owner, or `null` if it wasn't. */
    builtIn(building: string): number | null;
    built(): {
        [building: string]: number;
    };
    city(): City;
    /** The turn the city was founded. */
    foundedOn(): number;
    /** Who the city's owner took it from by force, or `null` if it came to them any other way. */
    takenFrom(): Player | null;
    /** The turn they took it, or `null`. */
    takenOn(): number | null;
    setTaken(turn: number, from: Player): void;
    /** Forgets it all, as the city changes hands. */
    clear(): void;
    record(building: string, year: number): void;
}
export declare class CityHeritageRegistry extends EntityRegistry<CityHeritage> {
    private _byCity;
    constructor();
    getByCity(city: City): CityHeritage | null;
    /** The city's, made the first time it is asked for: only to add to, as one made is saved. */
    forCity(city: City): CityHeritage;
}
export declare const cityHeritages: import("@civ-clone/core-game/Extension").Extension<CityHeritageRegistry>;
export default CityHeritage;
