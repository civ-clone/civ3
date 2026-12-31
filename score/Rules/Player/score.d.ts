import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Score from '@civ-clone/core-score/Rules/Score';
import TurnEnd from '@civ-clone/core-player/Rules/TurnEnd';
export type ScoreGame = Pick<
  Game,
  | 'cities'
  | 'cityGrowth'
  | 'difficulty'
  | 'extension'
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
/** What `player` would score for this turn alone: a point for each tile of land and each citizen, two for a happy one and
 *  none for an unhappy one, and one for each Future Technology, all times the level. */
export declare const turnScore: (
  player: Player,
  game: ScoreGame
) => {
  [term: string]: number;
};
/** A civilization's score: the average of its turns' so far. Winning adds more the sooner it comes. */
export declare const getRules: (game: ScoreGame) => (Score | TurnEnd)[];
export default getRules;
