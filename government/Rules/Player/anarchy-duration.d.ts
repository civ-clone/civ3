import AnarchyDuration from '../AnarchyDuration';
import { Game } from '@civ-clone/core-game';
/** The turns of Anarchy every revolution brings, and all of them for a Religious civilization. */
export declare const LEAST_TURNS = 2;
/** The most turns chance adds to them, from 1, and the most that having many cities does. */
export declare const CHANCE_TURNS = 4,
  CITY_TURNS = 3;
/** The turns that `cities` cities add, where `optimal` are as many as a civilization of this world keeps in order. */
export declare const cityTurns: (cities: number, optimal: number) => number;
/** How long the Anarchy after a revolution lasts, whatever brought the revolution about. */
export declare const getRules: ({
  cities,
  rng,
}: Pick<Game, 'cities' | 'rng'>) => AnarchyDuration[];
export default getRules;
