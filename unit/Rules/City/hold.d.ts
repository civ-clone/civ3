import { Game } from '@civ-clone/core-game';
import Hold from '@civ-clone/core-city-build/Rules/Hold';
/** How many citizens `item` takes from the city that builds it. */
export declare const populationCost: (item: unknown) => number;
/** A city waits to complete Settlers or Workers until it would have a citizen left. */
export declare const getRules: ({
  cityGrowth,
}: Pick<Game, 'cityGrowth'>) => Hold[];
export default getRules;
