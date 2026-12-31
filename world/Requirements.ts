import {
  Barricade,
  Fortress,
  Irrigation,
  Mine,
  Railroad,
  Road,
} from './TileImprovements';
import { Coal, Iron } from './TerrainFeatures';
import { Construction, SteamPower } from '../science/Advances';
import { Requirement, Target } from '@civ-clone/core-requirement/Requirement';
import { Land } from '@civ-clone/core-terrain/Types';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { terrainsWhere } from './terrainTable';

// Where Civilization III's tile improvements can be built, and what else they need, as the entries
//  `Rules/TileImprovement/available` makes its rules from. `registerRules` adds them to the
//  game's `requirements`. A tile improvement can be built by any one of its entries.

const tileImprovement = (
  id: string,
  subject: typeof TileImprovement,
  targets: Target[],
  where: (typeof Terrain)[]
): Requirement =>
  new Requirement({
    id: `civ3-world:tile-improvement/available/${id}`,
    subject,
    relation: 'requires',
    targets,
    range: 'tile',
    where,
  });

const land = terrainsWhere(({ terrain }) =>
    Object.prototype.isPrototypeOf.call(Land, terrain)
  ),
  withRoads = terrainsWhere(({ road }) => road > 0);

/** The entries `Rules/TileImprovement/available`'s deriver makes rules from. */
export const availableRequirements: Requirement[] = [
  tileImprovement(
    'Irrigation',
    Irrigation,
    [],
    terrainsWhere(({ irrigation }) => irrigation > 0)
  ),
  tileImprovement(
    'Mine',
    Mine,
    [],
    terrainsWhere(({ mine }) => mine > 0)
  ),
  tileImprovement('Road', Road, [], withRoads),
  tileImprovement('Railroad', Railroad, [SteamPower, Road], withRoads),
  tileImprovement('Fortress', Fortress, [Construction], land),
  tileImprovement('Barricade', Barricade, [Construction, Fortress], land),
];

/** The resources a player must be joined to before its workers can lay each tile improvement. */
export const resourcesNeeded: [typeof TileImprovement, (typeof Coal)[]][] = [
  [Railroad, [Iron, Coal]],
];

export default availableRequirements;
