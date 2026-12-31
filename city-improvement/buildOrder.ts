import buildingTable from './buildingTable';

/** Every building but the Wonders, in the rules' order, which a city's build list keeps. */
export const buildItems = buildingTable.map(({ building }) => building);

export default buildItems;
