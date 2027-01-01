import Dependencies from './Dependencies';
import Player from '@civ-clone/core-player/Player';
import Readers from '@civ-clone/base-diplomacy/lib/Readers';
export declare const readers: (
  dependencies: Dependencies,
  toward?: Player | null
) => Readers;
export default readers;
