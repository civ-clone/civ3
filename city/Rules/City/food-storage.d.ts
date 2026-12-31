import FoodStorage from '@civ-clone/core-city-growth/Rules/FoodStorage';
import { Game } from '@civ-clone/core-game';
export declare const getRules: (
  game: Pick<
    Game,
    | 'cityImprovements'
    | 'landMasses'
    | 'playerResearch'
    | 'rules'
    | 'terrainFeatures'
  >
) => FoodStorage[];
export default getRules;
