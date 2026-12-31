import { UnitAbility } from '../unitTable';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * Whether `unit` can do `ability`. An army can do what armies do, and what every one of its members can; only wheels are
 *  as much trouble to it under one of them as under all.
 */
export declare const hasAbility: (
  unit: Unit,
  ability: UnitAbility,
  game: Pick<Game, 'extension'>
) => boolean;
export default hasAbility;
