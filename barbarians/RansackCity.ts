import { CaptureCity } from '../unit/Actions';
import City from '@civ-clone/core-city/City';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import ransack, { RansackGame } from './lib/ransack';

/**
 * What barbarians do to a city nobody defends, where a civilization would take it. Its own kind of `CaptureCity`, so that
 *  whoever plays them goes for one as they would to take it. They are gone with what they took.
 */
export class RansackCity extends CaptureCity {
  #city: City;
  #game: RansackGame;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    city: City,
    ruleRegistry: RuleRegistry,
    game: RansackGame
  ) {
    super(from, to, unit, city, ruleRegistry);

    this.#city = city;
    this.#game = game;
  }

  perform(): boolean {
    const unit = this.unit();

    if (unit.destroyed()) {
      return false;
    }

    ransack(this.#city, unit.player(), this.#game);
    unit.destroy(null);

    return true;
  }
}

export default RansackCity;
