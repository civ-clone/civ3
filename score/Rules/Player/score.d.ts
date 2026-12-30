import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Score from '@civ-clone/core-score/Rules/Score';
export type ScoreGame = Pick<
  Game,
  | 'cities'
  | 'cityGrowth'
  | 'difficulty'
  | 'gameResult'
  | 'playerResearch'
  | 'specialists'
  | 'year'
>;
/** The land `player`'s cities hold: what their borders take in, or in a game with none, what they can work. */
export declare const landHeld: (
  player: Player,
  { cities }: Pick<Game, 'cities'>
) => number;
/**
 * A civilization's score: a point for each tile of land and each citizen, two for a happy one and none for an unhappy
 *  one, and one for each Future Technology, all times the level. Winning adds more the sooner it comes.
 */
export declare const getRules: (game: ScoreGame) => Score[];
export default getRules;
