import { ShipGame } from '../../lib/ship';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import { Game } from '@civ-clone/core-game';
export declare const getRules: (
  game: Pick<Game, 'cities' | 'cityBuilds'> & ShipGame
) => BuildingComplete[];
export default getRules;
