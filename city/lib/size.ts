/** The largest a town is, and the largest a city is before it's a metropolis (the rules file's `RULE`). */
export const TOWN = 6;
export const CITY = 12;

/** A city's class by its size: 0 a town, 1 a city, 2 a metropolis. */
export const sizeClass = (size: number): 0 | 1 | 2 =>
  size <= TOWN ? 0 : size <= CITY ? 1 : 2;

/** The food each class stores before it grows by one: 20, 40 and 60. */
export const foodBox = (size: number): number => [20, 40, 60][sizeClass(size)];
