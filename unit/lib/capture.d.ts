import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * What was captured on a tile from one player, and what was destroyed as it was no use: the names of their kinds as they
 *  were lost, so one Settlers, though two Workers come of it.
 */
export interface Haul {
  from: Player;
  captured: string[];
  destroyed: string[];
}
export type CaptureGame = Pick<
  Game,
  'engine' | 'extension' | 'playerResearch' | 'rules' | 'units'
>;
/** Whether `unit` can't defend itself at all: those who work, settle and explore, and guns. */
export declare const isDefenceless: (unit: Unit) => boolean;
/** Whether `unit` captures whom it finds without a defence. The barbarians only destroy them. */
export declare const canCapture: (unit: Unit) => boolean;
/** Whether there is somebody else's unit on `tile`, and none that can defend it. */
export declare const isUndefended: (
  tile: Tile,
  player: Player,
  game: CaptureGame
) => boolean;
/** Has `by`'s player take everybody else's units on `tile`, none of which can defend themselves. */
export declare const captureAll: (
  by: Unit,
  tile: Tile,
  game: CaptureGame
) => void;
