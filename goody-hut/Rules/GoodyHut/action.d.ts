import { Village } from '../../villageTable';
import Action from '@civ-clone/core-goody-hut/Rules/Action';
import { Game } from '@civ-clone/core-game';
/** Each thing a village can hold, by the class of what happens. */
export declare const villages: Map<Function, Village>;
/** What a village can hold for the unit that reaches it. How likely each is comes after (`discovered`). */
export declare const getRules: (game: Game) => Action[];
export default getRules;
