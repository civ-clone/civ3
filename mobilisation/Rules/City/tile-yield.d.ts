import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import { Game } from '@civ-clone/core-game';
/** What gives a tile the extra shield. */
export declare const MOBILISATION = 'Mobilisation';
/** In a mobilised civilization's city, while it builds a unit that fights, each tile that makes a shield makes one more. */
export declare const getRules: (
  game: Pick<Game, 'cityBuilds' | 'extension' | 'playerGovernments'>
) => CityTileYield[];
export default getRules;
