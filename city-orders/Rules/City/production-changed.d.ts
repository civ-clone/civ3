import BuildingCancelled from '@civ-clone/core-city-build/Rules/BulidingCancelled';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import { Game } from '@civ-clone/core-game';
import ProductionChanged from '@civ-clone/core-city-build/Rules/ProductionChanged';
/** What people, or a military leader, gave to something else never goes to a Great Wonder, though it does to all others. */
export declare const getRules: (
  game: Game
) => (BuildingCancelled | BuildingComplete | ProductionChanged)[];
export default getRules;
