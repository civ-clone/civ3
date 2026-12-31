import Complete from '@civ-clone/core-science/Rules/Complete';
import { Game } from '@civ-clone/core-game';
/** The advances that come with learning another: a Scientific civilization's as it enters an era, and Philosophy's. */
export declare const getRules: (
  game: Pick<Game, 'playerResearch' | 'rng'>
) => Complete[];
export default getRules;
