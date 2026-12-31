import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
/** For how many turns each citizen spent or drafted makes one of those left unhappy. */
export declare const TURNS_A_CITIZEN = 20;
/**
 * What a city's people still hold against its owner: turns of unhappiness left for citizens spent on hurrying, and for
 *  those drafted, each a counter that every citizen adds to and every turn takes one from.
 */
export declare class CityStrain extends DataObject {
    private _city;
    private _drafted;
    private _draftedOn;
    private _draftedThen;
    private _hurried;
    constructor(city: City);
    city(): City;
    drafted(): number;
    /** The turn anybody was last drafted. */
    draftedOn(): number;
    /** How many were drafted that turn. */
    draftedThen(): number;
    hurried(): number;
    draft(turn: number): void;
    hurry(citizens: number): void;
    pass(): void;
}
export declare class CityStrainRegistry extends EntityRegistry<CityStrain> {
    private _byCity;
    constructor();
    getByCity(city: City): CityStrain | null;
    /** The city's, made the first time it is asked for: only to add to, as one made is saved. */
    forCity(city: City): CityStrain;
}
/** Saved with the game. */
export declare const cityStrains: import("@civ-clone/core-game/Extension").Extension<CityStrainRegistry>;
export default CityStrain;
