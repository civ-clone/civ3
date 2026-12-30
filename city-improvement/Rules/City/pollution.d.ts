import { PollutionGame } from '../../lib/pollution';
import { Game } from '@civ-clone/core-game';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
export declare const getRules: (
  game: PollutionGame &
    Pick<Game, 'cities' | 'engine' | 'rng' | 'rules' | 'tileImprovements'>
) => ProcessYield[];
export default getRules;
