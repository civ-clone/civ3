import { Target } from './targets';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit` can pick what it bombs: an aircraft made for it, once its player has Smart Weapons. */
export declare const isPrecise: (
  unit: Unit,
  { playerResearch }: Pick<Game, 'playerResearch'>
) => boolean;
/** What a precision strike on `tile` is aimed at: a city's buildings, and its people only once it has none left. */
export declare const precisionTargetsOn: (
  unit: Unit,
  tile: Tile,
  game: Game
) => Target[][];
