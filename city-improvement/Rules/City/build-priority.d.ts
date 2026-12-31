import { CityNeeds } from '@civ-clone/base-city-improvement-rules/lib/buildPriority';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
type Need = [typeof CityImprovement, (needs: CityNeeds) => number];
/**
 * How much a city wants each building, before what it costs to keep, from 0 (not at all): rules of thumb, not the
 *  original's, whose computer players choose by weights of their own.
 */
export declare const needs: Need[];
export declare const everyday = 0.1;
export declare const warPriority = 100;
export declare const getRules: (
  game: Pick<
    Game,
    | 'cities'
    | 'cityGrowth'
    | 'cityImprovements'
    | 'interactions'
    | 'playerResearch'
    | 'units'
  >
) => BuildPriority[];
export default getRules;
