import Discovered from '@civ-clone/core-goody-hut/Rules/Discovered';
import { Game } from '@civ-clone/core-game';
/** One of `items`, each as likely as its `chance` against the others': `null` when none has any. */
export declare const drawFrom: <T>(
  items: T[],
  chance: (item: T) => number,
  rng: () => number
) => T | null;
/** What a village holds is drawn from what it can, as the level has it. */
export declare const getRules: (
  game: Pick<Game, 'difficulty' | 'engine' | 'goodyHuts' | 'rng'>
) => Discovered[];
export default getRules;
