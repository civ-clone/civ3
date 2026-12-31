import { BuildRoad, RoadTo } from '../../unit/Actions';
import Errands, { Errand, TRIED_AT_ONCE } from '../lib/Errands';
import { goTo, order } from '../lib/orders';
import { knownResources, maySettle } from '../../colonies/lib/colonies';
import City from '@civ-clone/core-city/City';
import Colony from '../../colonies/Colony';
import FoundColony from '../../colonies/FoundColony';
import LandMass from '@civ-clone/core-world/LandMass';
import { Lendable } from '@civ-clone/base-deal-term-resource/ResourceTerm';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { isDangerous } from '../lib/danger';
import networkOf from '../../resources/lib/network';
import worthOf from '../../resources/lib/worth';

/** Nobody sends workers away for good with fewer cities than this. */
export const CITIES_FOR_COLONIES = 3;

/** How far from a player's cities a colony may be: any nearer and their borders reach it in time, any farther is a long road. */
export const NEAREST = 3;
export const FARTHEST = 8;

/** Whether they are joining the road up behind them. */
interface ColonyErrand extends Errand {
  back?: boolean;
}

/**
 * How a computer player gets what lies in nobody's land: one of its workers lays a road to a luxury or a strategic resource it
 *  hasn't got, and settles there once the road joins it to the capital.
 */
export class Colonists extends Errands<ColonyErrand> {
  protected kind(): 'colony' {
    return 'colony';
  }

  /** The last of them has the land to work. */
  protected kept(): number {
    return 1;
  }

  protected isWorthwhile(player: Player, site: Tile): boolean {
    return (
      maySettle(player, site, this._game) &&
      !isDangerous(player, site, this._game)
    );
  }

  /** The best of what `workers`' player knows of and lacks on `land`: what it would be worth to them, for how far it is. */
  protected sitesFor(workers: Unit, land: LandMass): Tile[] {
    const game = this._game,
      player = workers.player();

    if (
      game.cities.getByPlayer(player).length < CITIES_FOR_COLONIES ||
      this.homesOf(player, land).length === 0
    ) {
      return [];
    }

    const cities = game.cities.getByPlayer(player).map((city) => city.tile()),
      world = game.playerWorlds.getByPlayer(player),
      worth = new Map<Lendable, number>(),
      worthFor = (resource: Lendable): number => {
        if (!worth.has(resource)) {
          worth.set(
            resource,
            // One already on its way, or cut off for now.
            this.hasColonyOn(player, resource)
              ? 0
              : worthOf(game, player, resource)
          );
        }

        return worth.get(resource)!;
      };

    return [
      ...new Set(
        cities.flatMap((city) => city.getSurroundingArea(FARTHEST).entries())
      ),
    ]
      .filter(
        (tile) =>
          !this.isGivenUp(player, tile) &&
          maySettle(player, tile, game) &&
          world.includes(tile) &&
          land.hasTile(tile) &&
          !isDangerous(player, tile, game)
      )
      .map((tile): [Tile, number] => {
        const distance = Math.min(
          ...cities.map((city) => city.distanceFrom(tile))
        );

        return [
          tile,
          distance < NEAREST
            ? 0
            : Math.max(
                ...knownResources(player, tile, game).map(({ resource }) =>
                  worthFor(resource)
                )
              ) / distance,
        ];
      })
      .filter(([, score]) => score > 0)
      .sort(([, a], [, b]) => b - a)
      .map(([tile]) => tile);
  }

  private hasColonyOn(player: Player, resource: Lendable): boolean {
    const game = this._game;

    return game.tileImprovements
      .entries()
      .some(
        (improvement) =>
          improvement instanceof Colony &&
          improvement.player() === player &&
          game.terrainFeatures
            .getByTerrain(improvement.tile().terrain())
            .some((feature) => feature instanceof (resource as any))
      );
  }

  /** The cities on `land` that a road would join a colony of `player`'s to: those joined to the capital, by whatever way. */
  private homesOf(player: Player, land: LandMass): City[] {
    const network = networkOf(this._game),
      capital = network.capitalOf(player);

    return capital === null
      ? []
      : [...network.groupOf(capital).cities].filter((city) =>
          land.hasTile(city.tile())
        );
  }

  /** Does the next thing towards a colony, and says whether there was one to do. */
  protected follow(errand: ColonyErrand): boolean {
    const { site, workers } = errand,
      player = workers.player(),
      here = workers.tile(),
      land = this._game.landMasses.getByTile(here);

    if (networkOf(this._game).reaches(player, site)) {
      return here === site
        ? order(workers, site, FoundColony)
        : goTo(workers, site);
    }

    if (here === site && order(workers, here, BuildRoad)) {
      return true;
    }

    if (here !== site && !errand.back) {
      return this.layTo(workers, site);
    }

    const homes = land === null ? [] : this.homesOf(player, land);

    // The road is laid all the way, and nothing can go along it: it's through the land of an enemy.
    if (homes.some((city) => city.tile() === here)) {
      return false;
    }

    errand.back = true;

    return homes
      .map((city): [Tile, number] => [
        city.tile(),
        city.tile().distanceFrom(here),
      ])
      .sort(([, a], [, b]) => a - b)
      .slice(0, TRIED_AT_ONCE)
      .some(([tile]) => this.layTo(workers, tile));
  }

  /** Has `workers` go to `to`, and lay a road on every tile of the way that has none. */
  private layTo(workers: Unit, to: Tile): boolean {
    return workers.tile().isNeighbourOf(to)
      ? order(workers, workers.tile(), BuildRoad) || goTo(workers, to)
      : order(workers, to, RoadTo);
  }
}

export default Colonists;
