import Advance from '@civ-clone/core-science/Advance';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
/** What `research` lacks for the nearest government to come after Despotism: nothing, once it knows one. */
export declare const toGovernment: (
  research: PlayerResearch
) => Set<typeof Advance>;
export default toGovernment;
