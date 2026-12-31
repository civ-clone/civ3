import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import { Game } from '@civ-clone/core-game';
export declare const getRules: ({
  cityGrowth,
  specialists,
}: Pick<Game, 'cityGrowth' | 'specialists'>) => CivilDisorder[];
export default getRules;
