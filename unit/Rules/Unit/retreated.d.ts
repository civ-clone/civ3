import { Game } from '@civ-clone/core-game';
import { Retreated } from '@civ-clone/base-unit-action-attack/Attack';
/** One that got away isn't dug in any more, and sees what is around where it went. */
export declare const getRules: ({
  engine,
  unitImprovements,
}: Pick<Game, 'engine' | 'unitImprovements'>) => Retreated[];
export default getRules;
