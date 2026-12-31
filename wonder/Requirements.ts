import {
  describedRequirementsOf,
  requirementsOf,
} from '../city-improvement/Requirements';
import { smallWonderTable } from './smallWonderTable';
import { wonderTable } from './wonderTable';

const wonders = [...wonderTable, ...smallWonderTable];

/** What each Wonder needs, as the entries its build rules are made from. */
export const buildRequirements = requirementsOf(wonders, 'civ3-wonder');

/** What the Civilopedia is told of the rules written by hand. */
export const describedRequirements = describedRequirementsOf(
  wonders,
  'civ3-wonder'
);

export default buildRequirements;
