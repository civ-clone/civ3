import { ResourceEntry } from '../../resources/resourceTable';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
type DepositsGame = Pick<
  Game,
  'cities' | 'rng' | 'terrainFeatures' | 'tileImprovements'
>;
/**
 * Each deposit in use may run out, one time in as many as the table says, and then turns up somewhere else that it could
 *  lie. Returns each that moved, and where to: nowhere, when there is no such tile left.
 */
export declare const depleteDeposits: (
  world: World,
  game: DepositsGame
) => [entry: ResourceEntry, from: Tile, to: Tile | null][];
export default depleteDeposits;
