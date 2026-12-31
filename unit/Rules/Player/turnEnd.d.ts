import { BuildingsGame } from '../../../city-improvement/lib/buildings';
import { Game } from '@civ-clone/core-game';
import TurnEnd from '@civ-clone/core-player/Rules/TurnEnd';
import Unit from '@civ-clone/core-unit/Unit';
/** How likely a ship is to sink where it isn't safe, each turn it ends there, and one of a Seafaring civilization's. */
export declare const SINKS: number, SEAFARING_SINKS: number;
/** Whether `unit` could sink where it is: the sea is safe for all the ships of a civilization that has `safeAtSea`. */
export declare const mightSink: (unit: Unit, safeAtSea: boolean) => boolean;
export declare const getRules: (
  game: BuildingsGame & Pick<Game, 'rng' | 'rules' | 'units'>
) => TurnEnd[];
export default getRules;
