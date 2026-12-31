import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Unit from '@civ-clone/core-unit/Unit';
/** Making a conscript, a `unit`, of one of a city's people. */
export declare class DraftCitizen extends PlayerAction<City> {
    private _unit;
    constructor(player: Player, city: City, unit: typeof Unit);
    unit(): typeof Unit;
}
export default DraftCitizen;
