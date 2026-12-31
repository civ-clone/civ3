import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
/** How often one that enslaves takes who it beat: ours, as no source gives the chance as more than "a third". */
export declare const ENSLAVES: number;
/** One that enslaves sometimes makes Workers of the land units it beats, and Privateers of the ships. */
export declare const getRules: (game: Game) => Defeated[];
export default getRules;
