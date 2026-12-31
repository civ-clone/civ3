import BuildingEntry from '../../BuildingEntry';
import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import { Game } from '@civ-clone/core-game';
/** One more food, shield or commerce for each building that adds it to each tile its city works. */
export declare const getRules: (
  table: BuildingEntry[],
  game: Pick<Game, 'cityImprovements' | 'landMasses' | 'playerResearch'>
) => CityTileYield[];
export default getRules;
