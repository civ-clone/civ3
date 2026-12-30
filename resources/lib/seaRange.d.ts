import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
/**
 * The groups of `ports` joined by water `player`'s trade can cross: the Coast always, the Sea with Astronomy, and the
 *  Ocean with Navigation or Magnetism.
 */
export declare const seaRange: (
  ports: City[],
  player: Player,
  research: PlayerResearch
) => City[][];
export default seaRange;
