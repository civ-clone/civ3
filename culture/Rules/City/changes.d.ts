import { BordersGame } from '../../lib/borders';
import CanBeWorked from '@civ-clone/core-city/Rules/CanBeWorked';
import CanFoundCity from '@civ-clone/core-city/Rules/CanFoundCity';
import Captured from '@civ-clone/core-city/Rules/Captured';
import Created from '@civ-clone/core-city/Rules/Created';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import Shrink from '@civ-clone/core-city-growth/Rules/Shrink';
import TerrainWorkSite from '@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
export type ChangesGame = BordersGame &
  Pick<Game, 'cityGrowth' | 'playerGovernments' | 'rng' | 'turn'>;
/** What becomes of a city's borders, culture and people as it is founded, taken or lost. */
export declare const getRules: (
  game: ChangesGame
) => (
  | CanBeWorked
  | CanFoundCity
  | Captured
  | Created
  | Destroyed
  | Shrink
  | TerrainWorkSite
  | Transferred
)[];
export default getRules;
