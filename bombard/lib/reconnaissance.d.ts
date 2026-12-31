import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** How far, in tiles, an aircraft sees from over a tile. No source has the number: it is mine. */
export declare const RECONNAISSANCE_SIGHT = 2;
type ReconnaissanceGame = Pick<Game, 'strategyNotes' | 'turn'>;
/** Where `player`'s aircraft have looked this turn, which it still knows of until the turn ends. */
export declare const reconnoitred: (
  player: Player,
  { strategyNotes, turn }: ReconnaissanceGame
) => Tile[];
/** Notes that one of `player`'s aircraft has looked at `tile`. */
export declare const noteReconnaissance: (
  player: Player,
  tile: Tile,
  game: ReconnaissanceGame
) => void;
/** Whether `unit` can be sent to look at `tile`. */
export declare const canReconnoitre: (unit: Unit, tile: Tile) => boolean;
export {};
