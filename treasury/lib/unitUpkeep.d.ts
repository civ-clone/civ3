import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
export type UnitUpkeepGame = Pick<
  Game,
  | 'cities'
  | 'cityGrowth'
  | 'clients'
  | 'difficulty'
  | 'playerGovernments'
  | 'units'
>;
/** What each of a player's units beyond the free ones costs, how many are free and how many there are to pay for. */
export interface UnitUpkeep {
  each: number;
  free: number;
  paidFor: Unit[];
}
/**
 * What `player`'s units cost a turn. The government keeps some for nothing, by how many towns, cities and metropolises
 *  there are, and a level some more for the computer players. A player without a city pays nothing.
 */
export declare const unitUpkeep: (
  player: Player,
  {
    cities,
    cityGrowth,
    clients,
    difficulty,
    playerGovernments,
    units,
  }: UnitUpkeepGame
) => UnitUpkeep;
/** The gold that comes to. */
export declare const unitGold: ({ each, free, paidFor }: UnitUpkeep) => number;
export default unitUpkeep;
