import { WithdrawGame as SharedGame } from '@civ-clone/base-territory/withdraw';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
export type WithdrawGame = SharedGame &
  Pick<Game, 'goodyHuts' | 'tileImprovements' | 'unitImprovements'>;
/** The nearest tile that is nobody's or its own for `unit`, by land on the same land, or else its nearest city. */
export declare const wayOut: (unit: Unit, game: WithdrawGame) => Tile | null;
/** Puts each of `units` off the land it is on, and returns those there was somewhere for. */
export declare const withdraw: (units: Unit[], game: WithdrawGame) => Unit[];
