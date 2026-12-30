import CityYield from '@civ-clone/core-city/Rules/Yield';
import { Game } from '@civ-clone/core-game';
export declare const getRules: ({
  cityGrowth,
  difficulty,
}: Pick<Game, 'cityGrowth' | 'difficulty'>) => CityYield[];
export default getRules;
