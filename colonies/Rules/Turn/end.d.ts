import { End } from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
/** A colony is given up once somebody's borders have reached it: what is there is theirs. */
export declare const getRules: (
  game: Pick<Game, 'engine' | 'rules' | 'tileImprovements'>
) => End[];
export default getRules;
