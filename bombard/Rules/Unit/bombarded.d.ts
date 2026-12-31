import Bombarded from '../Bombarded';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
export declare const getRules: (game: Game) => (Bombarded | Destroyed)[];
export default getRules;
