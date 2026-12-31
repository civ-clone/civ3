import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import { Game } from '@civ-clone/core-game';
export declare const getRules: ({
  cityGrowth,
  clients,
}: Pick<Game, 'cityGrowth' | 'clients'>) => BuildingComplete[];
export default getRules;
