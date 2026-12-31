import { BuildRoad, NoOrders, RoadTo } from '../../unit/Actions';
import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { goTo, order } from '../lib/orders';
import { knownResources, maySettle } from '../../colonies/lib/colonies';
import Colony from '../../colonies/Colony';
import FoundColony from '../../colonies/FoundColony';
import { Game } from '@civ-clone/core-game';
import { Lendable } from '@civ-clone/base-deal-term-resource/ResourceTerm';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { Workers } from '../../unit/Units';
import isEnemy from '../../bombard/lib/enemies';
import isHuman from '../../difficulty/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import networkOf from '../../resources/lib/network';
import worthOf from '../../resources/lib/worth';

/** Nobody sends workers away for good with fewer cities than this. */
export const CITIES_FOR_COLONIES = 3;

/** How far from a player's cities a colony may be: any nearer and their borders reach it in time, any farther is a long road. */
export const NEAREST = 3;
export const FARTHEST = 8;

/** How long one is tried for, how long until one given up is tried again, and how often anything to go for is looked for. */
export const TRIED_FOR = 80;
export const GIVEN_UP_FOR = 40;
export const LOOKED_FOR_EVERY = 5;

/** What a player's workers are about: who goes, where, and since when. */
interface Errand {
  site: Tile;
  since: number;
  workers: Unit;
}

/**
 * How a computer player gets what lies in nobody's land: one of its workers lays a road to a luxury or a strategic resource it
 *  hasn't got, and settles there once the road joins it to the capital.
 */
export class Colonists extends Strategy {
  private _game: Game;
  private _givenUp: WeakMap<Player, Map<Tile, number>> = new WeakMap();
  private _looked: WeakMap<Player, number> = new WeakMap();

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      isUnitAction(action) &&
      action.value() instanceof Workers &&
      !isHuman(action.player(), this._game.clients)
    );
  }

  attempt(action: PlayerAction): boolean {
    const workers = action.value() as Unit,
      errand = this.errandOf(workers.player()) ?? this.setOut(workers);

    if (errand === null || errand.workers !== workers) {
      return false;
    }

    if (this.follow(errand)) {
      return true;
    }

    this.giveUp(workers.player(), errand.site);

    return false;
  }

  private noteKey(player: Player): string {
    return generateKey('civ3-computer-player:colony', player);
  }

  /** What `player`'s workers are about already, if it can still be done. */
  private errandOf(player: Player): Errand | null {
    const errand =
      this._game.strategyNotes
        .getByKey<Errand>(this.noteKey(player))
        ?.value() ?? null;

    if (errand === null) {
      return null;
    }

    if (
      errand.workers.destroyed() ||
      errand.workers.player() !== player ||
      !maySettle(player, errand.site, this._game) ||
      this.isDangerous(player, errand.site) ||
      this._game.turn.value() - errand.since > TRIED_FOR
    ) {
      this.giveUp(player, errand.site);

      return null;
    }

    return errand;
  }

  private giveUp(player: Player, site: Tile): void {
    const note = this._game.strategyNotes.getByKey(this.noteKey(player)),
      given = this._givenUp.get(player) ?? new Map<Tile, number>();

    if (note) {
      this._game.strategyNotes.unregister(note);
    }

    this._givenUp.set(player, given.set(site, this._game.turn.value()));
  }

  /** Finds something for `workers` to go and get, where there's anything. */
  private setOut(workers: Unit): Errand | null {
    const game = this._game,
      player = workers.player(),
      turn = game.turn.value(),
      looked = this._looked.get(player);

    if (
      (looked !== undefined && turn - looked < LOOKED_FOR_EVERY) ||
      game.cities.getByPlayer(player).length < CITIES_FOR_COLONIES ||
      // The last of them has the land to work.
      game.units.getByPlayer(player).filter((unit) => unit instanceof Workers)
        .length < 2
    ) {
      return null;
    }

    this._looked.set(player, turn);

    const site = this.bestSite(workers);

    if (site === null) {
      return null;
    }

    const errand = { site, since: turn, workers };

    game.strategyNotes.replace(
      new StrategyNote<Errand>(this.noteKey(player), errand)
    );

    return errand;
  }

  /** The best of what `workers`' player knows of and lacks: what it would be worth to them, for how far it is. */
  private bestSite(workers: Unit): Tile | null {
    const game = this._game,
      player = workers.player(),
      cities = game.cities.getByPlayer(player).map((city) => city.tile()),
      world = game.playerWorlds.getByPlayer(player),
      given = this._givenUp.get(player),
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
          game.turn.value() - (given?.get(tile) ?? -Infinity) > GIVEN_UP_FOR &&
          maySettle(player, tile, game) &&
          world.includes(tile) &&
          !this.isDangerous(player, tile)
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
      .reduce<[Tile | null, number]>(
        (best, site) => (site[1] > best[1] ? site : best),
        [null, 0]
      )[0];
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

  /** Whether an enemy, or the barbarians, are on `tile` or next to it. */
  private isDangerous(player: Player, tile: Tile): boolean {
    return [tile, ...tile.getNeighbours()].some((near) =>
      this._game.units
        .getByTile(near)
        .some((unit: Unit) => isEnemy(player, unit.player(), this._game))
    );
  }

  /** Does the next thing towards a colony, and says whether there was one to do. */
  private follow({ site, workers }: Errand): boolean {
    const player = workers.player(),
      network = networkOf(this._game),
      here = workers.tile(),
      capital = network.capitalOf(player);

    if (network.reaches(player, site)) {
      return here === site
        ? order(workers, site, FoundColony)
        : goTo(workers, site);
    }

    if (capital === null) {
      return false;
    }

    // Its road is known to join the capital from the next turn on.
    if (here === site) {
      return (
        order(workers, here, BuildRoad) ||
        this.layTo(workers, capital.tile()) ||
        order(workers, here, NoOrders)
      );
    }

    return this.layTo(workers, site);
  }

  /** Has `workers` go to `to`, and lay a road on every tile of the way that has none. */
  private layTo(workers: Unit, to: Tile): boolean {
    return workers.tile().isNeighbourOf(to)
      ? order(workers, workers.tile(), BuildRoad) || goTo(workers, to)
      : order(workers, to, RoadTo);
  }
}

export default Colonists;
