import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { Game } from '@civ-clone/core-game';
type HandedGame = Pick<Game, 'strategyNotes' | 'turn'>;
/** Notes that `shields` of what `cityBuild` has were given to it this turn, and not for a Great Wonder. */
export declare const noteHanded: (
  cityBuild: CityBuild,
  shields: number,
  game: HandedGame
) => void;
/** How many such shields `cityBuild` was given this turn. */
export declare const handed: (
  cityBuild: CityBuild,
  { strategyNotes, turn }: HandedGame
) => number;
export declare const forgetHanded: (
  cityBuild: CityBuild,
  { strategyNotes }: Pick<Game, 'strategyNotes'>
) => void;
export {};
