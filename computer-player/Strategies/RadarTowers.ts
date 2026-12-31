import Errands, { Errand } from '../lib/Errands';
import { goTo, order } from '../lib/orders';
import {
  hasRadar,
  mayBuild,
  structureTable,
} from '../../structures/lib/structures';
import { BuildRadarTower } from '../../structures/Actions';
import City from '@civ-clone/core-city/City';
import LandMass from '@civ-clone/core-world/LandMass';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { RadarTower } from '../../structures/Structures';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isDangerous } from '../lib/danger';
import isEnemy from '../../bombard/lib/enemies';

/** A city this near one of an enemy's, in tiles, is at the front. */
export const FRONT = 8;

/** How many cities each of the workers a player keeps has to see to, at the most. */
export const CITIES_PER_WORKER = 4;

const [entry] = structureTable.filter(
  ({ structure }) => structure === RadarTower
);

/** How a computer player at war puts up Radar Towers: beside its cities nearest the enemy, one at a time. */
export class RadarTowers extends Errands {
  protected kind(): 'radar-tower' {
    return 'radar-tower';
  }

  protected kept(player: Player): number {
    return Math.ceil(
      this._game.cities.getByPlayer(player).length / CITIES_PER_WORKER
    );
  }

  handles(action: PlayerAction): boolean {
    return (
      super.handles(action) &&
      this._game.playerResearch
        .getByPlayer(action.player())
        .completed(entry.advance)
    );
  }

  protected isWorthwhile(player: Player, site: Tile): boolean {
    return (
      this.isSite(player, site) &&
      this.front(player).some((city) => city.tile().isNeighbourOf(site))
    );
  }

  private isSite(player: Player, tile: Tile): boolean {
    return (
      mayBuild(entry, player, tile, this._game) &&
      !isDangerous(player, tile, this._game)
    );
  }

  /** The cities of `player`'s near an enemy's that no Radar Tower helps, the nearest first. */
  private front(player: Player): City[] {
    const game = this._game,
      theirs = game.cities
        .filter(
          (city) =>
            !city.destroyed() &&
            !isBarbarian(city.player()) &&
            isEnemy(player, city.player(), game)
        )
        .map((city) => city.tile());

    return theirs.length === 0
      ? []
      : game.cities
          .getByPlayer(player)
          .filter(
            (city) => !city.destroyed() && !hasRadar(player, city.tile(), game)
          )
          .map((city): [City, number] => [
            city,
            Math.min(...theirs.map((tile) => city.tile().distanceFrom(tile))),
          ])
          .filter(([, distance]) => distance <= FRONT)
          .sort(([, a], [, b]) => a - b)
          .map(([city]) => city);
  }

  /** The nearest place to `workers` beside each city at the front. */
  protected sitesFor(workers: Unit, land: LandMass): Tile[] {
    const player = workers.player(),
      here = workers.tile();

    return this.front(player).flatMap((city) =>
      city
        .tile()
        .getNeighbours()
        .filter(
          (tile) =>
            land.hasTile(tile) &&
            !this.isGivenUp(player, tile) &&
            this.isSite(player, tile)
        )
        .sort((a, b) => a.distanceFrom(here) - b.distanceFrom(here))
        .slice(0, 1)
    );
  }

  protected follow({ site, workers }: Errand): boolean {
    return workers.tile() === site
      ? order(workers, site, BuildRadarTower)
      : goTo(workers, site);
  }
}

export default RadarTowers;
