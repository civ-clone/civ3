import smallWonderTable from './smallWonderTable';
import wonderTable from './wonderTable';

/** Every Great Wonder and then every small Wonder, in the rules' order, which a city's build list keeps. */
export const buildItems = [...wonderTable, ...smallWonderTable].map(
  ({ building }) => building
);

export default buildItems;
