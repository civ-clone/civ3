import { BordersGame } from '../../lib/borders';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
/** Borders move once a turn, by the culture every city has gathered. */
export declare const getRules: (game: BordersGame) => Start[];
export default getRules;
