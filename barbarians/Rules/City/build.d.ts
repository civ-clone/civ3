import { Build } from '@civ-clone/core-city-build/Rules/Build';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import Unit from '@civ-clone/core-unit/Unit';
/** The one unit a barbarian city builds. */
export declare const barbarianUnit: (
  playerResearchRegistry: PlayerResearchRegistry
) => typeof Unit;
/** What a barbarian city may build: `barbarianUnit`, and nothing else. */
export declare const getRules: (
  playerResearchRegistry: PlayerResearchRegistry
) => Build[];
export default getRules;
