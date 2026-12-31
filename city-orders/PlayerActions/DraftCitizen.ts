import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Unit from '@civ-clone/core-unit/Unit';

/** Making a conscript, a `unit`, of one of a city's people. */
export class DraftCitizen extends PlayerAction<City> {
  private _unit: typeof Unit;

  constructor(player: Player, city: City, unit: typeof Unit) {
    super(player, city);

    this._unit = unit;

    this.addKey('unit');
  }

  unit(): typeof Unit {
    return this._unit;
  }
}

export default DraftCitizen;
