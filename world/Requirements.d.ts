import { Coal } from './TerrainFeatures';
import { Requirement } from '@civ-clone/core-requirement/Requirement';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
/** The entries `Rules/TileImprovement/available`'s deriver makes rules from. */
export declare const availableRequirements: Requirement[];
/** The resources a player must be joined to before its workers can lay each tile improvement. */
export declare const resourcesNeeded: [
  typeof TileImprovement,
  (typeof Coal)[]
][];
export default availableRequirements;
