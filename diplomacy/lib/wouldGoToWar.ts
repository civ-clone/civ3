import Dependencies from './Dependencies';
import Player from '@civ-clone/core-player/Player';
import { wouldGoToWar as baseWouldGoToWar } from '@civ-clone/base-diplomacy/lib/wouldGoToWar';
import readers from './readers';

export const wouldGoToWar = (
  dependencies: Dependencies,
  player: Player,
  other: Player
): boolean =>
  baseWouldGoToWar(
    dependencies,
    readers(dependencies, other),
    4,
    player,
    other
  );

export default wouldGoToWar;
