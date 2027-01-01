import BaseDependencies from '@civ-clone/base-diplomacy/lib/Dependencies';
import Player from '@civ-clone/core-player/Player';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
export interface Dependencies extends BaseDependencies {
    gameDifficultyRegistry: GameDifficultyRegistry;
    /** How a computer player feels about another, below 0 the warmer (`lib/attitude`). */
    attitude?: (holder: Player, toward: Player) => number;
}
export default Dependencies;
