import Errands, { Errand } from '../lib/Errands';
import LandMass from '@civ-clone/core-world/LandMass';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** A city this near one of an enemy's, in tiles, is at the front. */
export declare const FRONT = 8;
/** How many cities each of the workers a player keeps has to see to, at the most. */
export declare const CITIES_PER_WORKER = 4;
/** How a computer player at war puts up Radar Towers: beside its cities nearest the enemy, one at a time. */
export declare class RadarTowers extends Errands {
  protected kind(): 'radar-tower';
  protected kept(player: Player): number;
  handles(action: PlayerAction): boolean;
  protected isWorthwhile(player: Player, site: Tile): boolean;
  private isSite;
  /** The cities of `player`'s near an enemy's that no Radar Tower helps, the nearest first. */
  private front;
  /** The nearest place to `workers` beside each city at the front. */
  protected sitesFor(workers: Unit, land: LandMass): Tile[];
  protected follow({ site, workers }: Errand): boolean;
}
export default RadarTowers;
