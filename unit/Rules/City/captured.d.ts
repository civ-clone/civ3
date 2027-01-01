import Captured from '@civ-clone/core-city/Rules/Captured';
import { Game } from '@civ-clone/core-game';
/** A city that goes over to another civilization takes its garrison with it, and is known to its new owner. */
export declare const getRules: ({
  playerWorlds,
  units,
}: Pick<Game, 'playerWorlds' | 'units'>) => Captured[];
export default getRules;
