import Dependencies from './Dependencies';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
export declare const unitsToWithdraw: (
  dependencies: Dependencies,
  person: Player,
  computer: Player
) => Unit[];
export declare const withdrawOnPeace: (
  dependencies: Dependencies,
  player: Player,
  other: Player
) => void;
export default withdrawOnPeace;
