import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit` could be based on `to`, one of its player's cities or Airfields, or a ship with room for it, and reach it. */
export declare const canRebase: (unit: Unit, to: Tile, game: Game) => boolean;
/** Everywhere `unit` could be based from this turn on. */
export declare const basesFor: (unit: Unit, game: Game) => Tile[];
