import { End } from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
/**
 * A colony is given up once somebody's borders have reached it, as what is there is theirs, once there is nothing left to
 *  work there, or once whoever had it is out of the game.
 */
export declare const getRules: (
  game: Pick<
    Game,
    'engine' | 'players' | 'rules' | 'terrainFeatures' | 'tileImprovements'
  >
) => End[];
export default getRules;
