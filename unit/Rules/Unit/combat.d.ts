import { BattlesGame } from '../../lib/battles';
import CombatResolver from '@civ-clone/core-unit/Rules/CombatResolver';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
/** How likely `winner` is to be promoted for beating `loser`. */
export declare const promotionChance: (
  winner: Unit,
  loser: Unit,
  game: Pick<Game, 'unitImprovements'>
) => number;
/** Battles fought a round at a time, the hit points each rank has, and the ranks winning earns. */
export declare const getRules: (
  game: BattlesGame & Pick<Game, 'rng' | 'rules' | 'unitImprovements'>
) => (CombatResolver | Defeated | UnitYield)[];
export default getRules;
