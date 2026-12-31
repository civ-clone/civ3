import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { Game } from '@civ-clone/core-game';
type HandedGame = Pick<Game, 'strategyNotes'>;
/** How many shields of what `cityBuild` has were given to it, and not for a Great Wonder. */
export declare const handed: (
  cityBuild: CityBuild,
  { strategyNotes }: HandedGame
) => number;
/** Notes `shields` more of them. The note stays until what the city builds is done, or they are lost. */
export declare const noteHanded: (
  cityBuild: CityBuild,
  shields: number,
  game: HandedGame
) => void;
export declare const forgetHanded: (
  cityBuild: CityBuild,
  { strategyNotes }: HandedGame
) => void;
export {};
