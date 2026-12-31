import { BattlesGame } from '../../lib/battles';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit` may attack again this turn: once is all but a few have. What moves it has left, it may still make. */
export declare const mayAttackAgain: (
  unit: Unit,
  game: BattlesGame & Pick<Game, 'extension'>
) => boolean;
export declare const getRules: (game: BattlesGame) => (Destroyed | Moved)[];
export default getRules;
