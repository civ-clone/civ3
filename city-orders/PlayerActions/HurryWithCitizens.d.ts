import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
/** Finishing what a city builds by spending `citizens` of its people. */
export declare class HurryWithCitizens extends PlayerAction<City> {
    private _citizens;
    constructor(player: Player, city: City, citizens: number);
    citizens(): number;
}
export default HurryWithCitizens;
