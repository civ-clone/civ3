import BuildingEntry from '../../../city-improvement/BuildingEntry';
import Complete from '@civ-clone/core-science/Rules/Complete';
import { Game } from '@civ-clone/core-game';
type ResearchGame = Pick<
  Game,
  'cityImprovements' | 'playerResearch' | 'rules' | 'wonders'
>;
/**
 * What an advance does to the Wonders in `table`: it ends some for the player that learns it, who is told; and a player
 *  with the Great Library is given any that enough other civilizations know.
 */
export declare const getRules: (
  table: BuildingEntry[],
  game: ResearchGame
) => Complete[];
export default getRules;
