import { BuildCost } from '@civ-clone/core-city-build/Rules/BuildCost';
import BuildCostModifier from '@civ-clone/core-city-build/Rules/BuildCostModifier';
import BuildingEntry from '../../BuildingEntry';
import { Game } from '@civ-clone/core-game';
/** The most a Palace costs. */
export declare const DEAREST_PALACE = 1000;
/**
 * What moving the Palace costs an empire of `cities` cities, where the world's size suits `optimal`: a hundred for each
 *  sixth of that number, between the rules' least and `DEAREST_PALACE`.
 */
export declare const palaceCost: (
  cities: number,
  optimal: number,
  least: number
) => number;
/** What each in `table` costs, with what it does that no other rule says (`describedBuilding`). */
export declare const costRules: (
  table: BuildingEntry[],
  area: string
) => BuildCost[];
export declare const getRules: (
  table: BuildingEntry[],
  game: Pick<Game, 'cities' | 'landMasses'>
) => (BuildCost | BuildCostModifier)[];
export default getRules;
