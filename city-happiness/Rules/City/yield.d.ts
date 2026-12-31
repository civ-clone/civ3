import BornContent from '@civ-clone/base-city-happiness/Rules/BornContent';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import { Game } from '@civ-clone/core-game';
export declare const getRules: ({
  cityGrowth,
  difficulty,
}: Pick<Game, 'cityGrowth' | 'difficulty'>) => (BornContent | CityYield)[];
export default getRules;
