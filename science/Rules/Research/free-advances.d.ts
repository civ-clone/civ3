import Complete from '@civ-clone/core-science/Rules/Complete';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { FreeAdvanceGame } from '../../lib/freeAdvance';
/** The advances that come with learning another: a Scientific civilization's as it enters an era, and Philosophy's. */
export declare const getRules: (
  game: FreeAdvanceGame
) => (Complete | TurnStart)[];
export default getRules;
