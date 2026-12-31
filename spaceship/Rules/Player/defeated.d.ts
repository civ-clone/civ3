import Defeated from '@civ-clone/core-player/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
export declare const getRules: (game: Pick<Game, 'spaceships'>) => Defeated[];
export default getRules;
