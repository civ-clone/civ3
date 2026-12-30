import { Level, levels } from './data/levels';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { Regent } from './Difficulties';

/**
 * The level a game is played at, 0 (Chieftain) to 7 (Sid). A game with none set plays at Regent, where the computer
 *  players pay what a person does.
 */
export const levelOf = (
  gameDifficultyRegistry: GameDifficultyRegistry
): number => (gameDifficultyRegistry.get() ?? Regent).level();

/** What the game's level changes. One beyond the last, from another rule set's level, plays as the last. */
export const levelNumbers = (
  gameDifficultyRegistry: GameDifficultyRegistry
): Level =>
  levels[Math.min(levelOf(gameDifficultyRegistry), levels.length - 1)];

/** What a player's builds, growth and research are measured against, in tenths. */
export const costFactor = (
  gameDifficultyRegistry: GameDifficultyRegistry,
  human: boolean
): number => (human ? 10 : levelNumbers(gameDifficultyRegistry).computerCost);
