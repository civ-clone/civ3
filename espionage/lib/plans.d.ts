import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
type PlansGame = Pick<Game, 'strategyNotes' | 'turn'>;
/** The tiles of the units `player` knows of from plans stolen this turn, which are good until it ends. */
export declare const tilesInPlans: (
  player: Player,
  game: PlansGame & Pick<Game, 'units'>
) => Tile[];
/** Notes that `player` has `rival`'s plans, and what they show of the map. */
export declare const notePlans: (
  player: Player,
  rival: Player,
  game: Game
) => void;
export {};
