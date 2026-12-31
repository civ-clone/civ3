import Cost from '@civ-clone/core-city/Rules/Cost';
import { Game } from '@civ-clone/core-game';
import Specialist from '@civ-clone/core-city/Specialist';
import Yield from '@civ-clone/core-yield/Yield';
/** What each specialist gives. */
export declare const specialistYields: [
    typeof Specialist,
    new (value: number, provider: string) => Yield,
    number
][];
/** What a citizen eats a turn. */
export declare const FOOD_EATEN = 2;
export declare const getRules: ({ cityGrowth, specialists, }: Pick<Game, "cityGrowth" | "specialists">) => Cost[];
export default getRules;
