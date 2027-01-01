import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
export declare const isMobilised: (
  player: Player,
  game: Pick<Game, 'extension'>
) => boolean;
/** Whether `player` can mobilise: at any time once they know Nationalism, at war or not. */
export declare const canMobilise: (
  player: Player,
  game: Pick<Game, 'extension' | 'playerResearch'>
) => boolean;
export declare const mobilise: (
  player: Player,
  game: Pick<Game, 'engine' | 'extension' | 'playerResearch' | 'turn'>
) => boolean;
/** Puts `player` back to what they do in peace, if they were mobilised. */
export declare const demobilise: (
  player: Player,
  game: Pick<Game, 'engine' | 'extension'>
) => void;
