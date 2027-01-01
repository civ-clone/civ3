import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
/** What follows from a move, as in any of the games (`base-unit-lifecycle`). A ship is lost at sea as its turn ends. */
export declare const getRules: (
  game: Pick<
    Game,
    | 'cities'
    | 'engine'
    | 'interactions'
    | 'rng'
    | 'rules'
    | 'transports'
    | 'units'
  >
) => Moved[];
export default getRules;
