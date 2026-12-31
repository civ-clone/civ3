import { Game } from '@civ-clone/core-game';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** The ship on `to` with room for `unit`, or `null`. */
export declare const carrierFor: (
  unit: Unit,
  to: Tile,
  { units }: Pick<Game, 'units'>
) => ITransport | null;
export default carrierFor;
