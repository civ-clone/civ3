import { unitTable } from './unitTable';

/** Every unit a city can build, in the order a city's list has them: the rules' own. */
export const buildItems = unitTable
  .filter(({ madeByWonder }) => !madeByWonder)
  .map(({ unit }) => unit);

export default buildItems;
