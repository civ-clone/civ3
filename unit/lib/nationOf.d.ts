import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
export type NationGame = Pick<Game, 'extension'>;
/** Whose people `unit` is of: its owner's, unless it was captured from somebody. */
export declare const nationOf: (unit: Unit, game: NationGame) => Player;
/** Whether `unit` serves somebody who isn't of its people. */
export declare const isForeign: (unit: Unit, game: NationGame) => boolean;
/** Has `unit` be of `nation`'s people from now on. */
export declare const setNation: (
  unit: Unit,
  nation: Player,
  game: NationGame
) => void;
/** As `unit` is destroyed. */
export declare const forgetNation: (unit: Unit, game: NationGame) => void;
export default nationOf;
