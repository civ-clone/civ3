import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { Target } from './targets';
/** Fires each of `unit`'s shots at `tile`, and returns what was hit. */
export declare const strike: (
  unit: Unit,
  tile: Tile,
  action: Action,
  game: Game
) => Target[];
export default strike;
