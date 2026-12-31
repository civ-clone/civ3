import BuildingEntry from '../../BuildingEntry';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Cost from '@civ-clone/core-city/Rules/Cost';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
type UpkeepGame = Pick<Game, 'cityImprovements' | 'playerResearch'>;
/** What `Building` costs `player` a turn to keep. */
export declare const upkeep: (
  Building: typeof CityImprovement,
  player: Player,
  game: UpkeepGame
) => number;
export declare const getRules: (
  table: BuildingEntry[],
  game: UpkeepGame
) => Cost[];
export default getRules;
