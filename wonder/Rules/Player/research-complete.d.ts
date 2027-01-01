import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import BuildingEntry from '../../../city-improvement/BuildingEntry';
import Complete from '@civ-clone/core-science/Rules/Complete';
import { Game } from '@civ-clone/core-game';
type ResearchGame = Pick<
  Game,
  'cityImprovements' | 'interactions' | 'playerResearch' | 'rules' | 'wonders'
>;
/** The same at the start of each of its owner's turns: for one just built, or just taken with its city. */
export declare const sharedAtTurnStart: (
  table: BuildingEntry[],
  game: ResearchGame & Pick<Game, 'advances'>
) => TurnStart[];
/**
 * What an advance does to the Wonders in `table`: it ends some for the player that learns it, who is told; and a player
 *  with the Great Library is given any that enough others it has met know.
 */
export declare const getRules: (
  table: BuildingEntry[],
  game: ResearchGame
) => Complete[];
export default getRules;
