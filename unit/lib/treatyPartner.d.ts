import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { WorkedTileRegistry } from '@civ-clone/core-city/WorkedTileRegistry';
export declare const treatyPartner: (
  unit: Unit,
  tile: Tile,
  interactionRegistry: InteractionRegistry,
  tileImprovementRegistry: TileImprovementRegistry,
  workedTileRegistry: WorkedTileRegistry,
  holderOf?: (tile: Tile) => Player | null
) => Player | null;
export default treatyPartner;
