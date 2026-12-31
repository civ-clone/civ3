import { Level } from './data/levels';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
/**
 * The level a game is played at, 0 (Chieftain) to 7 (Sid). A game with none set plays at Regent, where the computer
 *  players pay what a person does.
 */
export declare const levelOf: (
  gameDifficultyRegistry: GameDifficultyRegistry
) => number;
/** What the game's level changes. One beyond the last, from another rule set's level, plays as the last. */
export declare const levelNumbers: (
  gameDifficultyRegistry: GameDifficultyRegistry
) => Level;
/** What a player's builds, growth and research are measured against, in tenths. */
export declare const costFactor: (
  gameDifficultyRegistry: GameDifficultyRegistry,
  human: boolean
) => number;
