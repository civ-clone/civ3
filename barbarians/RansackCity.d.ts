import { CaptureCity } from '../unit/Actions';
import City from '@civ-clone/core-city/City';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { RansackGame } from './lib/ransack';
/**
 * What barbarians do to a city nobody defends, where a civilization would take it. Its own kind of `CaptureCity`, so that
 *  whoever plays them goes for one as they would to take it. They are gone with what they took.
 */
export declare class RansackCity extends CaptureCity {
  #private;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    city: City,
    ruleRegistry: RuleRegistry,
    game: RansackGame
  );
  perform(): boolean;
}
export default RansackCity;
