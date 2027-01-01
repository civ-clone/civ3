import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit` is one to hold a tile with: on land, and no better at attacking than at that. */
export declare const isGuard: (unit: Unit) => boolean;
/** Whether `player` has a guard on `tile`, other than `but`. */
export declare const isGuarded: (
  tile: Tile,
  player: Player,
  { units }: Pick<Game, 'units'>,
  but?: Unit | null
) => boolean;
/** Whether `unit` is aboard a ship, and so goes when it does. */
export declare const isAboard: (unit: Unit) => boolean;
/**
 * Whether `unit` can leave `city`: nobody its player knows of near is about to attack it, nobody in it resists, and enough guards stay. They are as many as the shared
 *  computer player keeps, one and another for each four citizens, and all that martial law has a use for, or it would only
 *  send for them to come back.
 */
export declare const canLeave: (
  unit: Unit,
  city: City,
  game: Pick<
    Game,
    | 'cityGrowth'
    | 'extension'
    | 'interactions'
    | 'playerGovernments'
    | 'rules'
    | 'units'
  >
) => boolean;
