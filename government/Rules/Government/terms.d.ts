import Government from '@civ-clone/core-government/Government';
import GovernmentTerms from '@civ-clone/base-government-terms/Rules/GovernmentTerms';
import { Terms } from '@civ-clone/base-government-terms/lib/terms';
/** What a government does, from the table of them, for the computer players to compare. No rule of play asks. */
export declare const terms: (
  GovernmentType: typeof Government
) => Partial<Terms>;
export declare const getRules: () => GovernmentTerms[];
export default getRules;
