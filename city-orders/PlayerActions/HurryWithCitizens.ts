import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';

/** Finishing what a city builds by spending `citizens` of its people. */
export class HurryWithCitizens extends PlayerAction<City> {
  private _citizens: number;

  constructor(player: Player, city: City, citizens: number) {
    super(player, city);

    this._citizens = citizens;

    this.addKey('citizens');
  }

  citizens(): number {
    return this._citizens;
  }
}

export default HurryWithCitizens;
