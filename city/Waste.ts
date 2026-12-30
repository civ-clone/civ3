import Production from '@civ-clone/base-terrain-yield-production/Production';
import { makeNegative } from '@civ-clone/core-yield/NegativeYield';

/** The shields a city loses, as `Corruption` is the commerce: a negative `Production`, so the city's is net of it. */
export class Waste extends Production {}

makeNegative(Waste);

export default Waste;
