import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Tile from '@civ-clone/core-world/Tile';
/**
 * The groups of `ports` joined by water `player`'s trade can cross: the Coast always, the Sea with Astronomy, and the
 *  Ocean with Navigation or Magnetism. Nothing passes a tile that is `closed`, by an enemy's ship.
 */
export declare const seaRange: (
  ports: City[],
  player: Player,
  research: PlayerResearch,
  closed?: Set<Tile>
) => City[][];
export default seaRange;
