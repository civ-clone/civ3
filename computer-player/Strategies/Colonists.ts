import { BuildRoad, RoadTo } from '../../unit/Actions';
import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { goTo, order } from '../lib/orders';
import { knownResources, maySettle } from '../../colonies/lib/colonies';
import City from '@civ-clone/core-city/City';
import Colony from '../../colonies/Colony';
import FoundColony from '../../colonies/FoundColony';
import { Game } from '@civ-clone/core-game';
import LandMass from '@civ-clone/core-world/LandMass';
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

/** How many are tried, best first, for one that can be reached: of the sites, and of the cities to join one to. */
const TRIED_AT_ONCE = 3;

/** What a player's workers are about: who goes, where, and since when, and whether they are joining the road up behind them. */
interface Errand {
  back: boolean;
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
  private _looked: WeakMap<Player, Map<LandMass, number>> = new WeakMap();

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
      errand = this.errandOf(workers.player());

    if (errand === null) {
      return this.setOut(workers);
    }

    if (errand.workers !== workers) {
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

    // They have settled there, or something became of them or of the site.
    if (
      errand.workers.destroyed() ||
      errand.workers.player() !== player ||
      !maySettle(player, errand.site, this._game)
    ) {
      this.forget(player);

      return null;
    }

    if (
      this.isDangerous(player, errand.site) ||
      this._game.turn.value() - errand.since > TRIED_FOR
    ) {
      this.giveUp(player, errand.site);
      // Or they'd go on with the road they were told to lay.
      errand.workers.activate();

      return null;
    }

    return errand;
  }

  private forget(player: Player): void {
    const note = this._game.strategyNotes.getByKey(this.noteKey(player));

    if (note) {
      this._game.strategyNotes.unregister(note);
    }
  }

  private giveUp(player: Player, site: Tile): void {
    const given = this._givenUp.get(player) ?? new Map<Tile, number>();

    this.forget(player);
    this._givenUp.set(player, given.set(site, this._game.turn.value()));
  }

  /** Finds something for `workers` to go and get, where there's anything, and has them start. */
  private setOut(workers: Unit): boolean {
    const game = this._game,
      player = workers.player(),
      since = game.turn.value(),
      land = game.landMasses.getByTile(workers.tile()),
      looked = this._looked.get(player) ?? new Map<LandMass, number>();

    if (
      land === null ||
      since - (looked.get(land) ?? -Infinity) < LOOKED_FOR_EVERY ||
      game.cities.getByPlayer(player).length < CITIES_FOR_COLONIES ||
      // The last of them has the land to work.
      game.units.getByPlayer(player).filter((unit) => unit instanceof Workers)
        .length < 2 ||
      this.homesOf(player, land).length === 0
    ) {
      return false;
    }

    this._looked.set(player, looked.set(land, since));

    return this.sitesFor(workers, land).some((site) => {
      const errand = { back: false, site, since, workers };

      if (!this.follow(errand)) {
        return false;
      }

      game.strategyNotes.replace(
        new StrategyNote<Errand>(this.noteKey(player), errand)
      );

      return true;
    });
  }

  /** The best of what `workers`' player knows of and lacks on `land`: what it would be worth to them, for how far it is. */
  private sitesFor(workers: Unit, land: LandMass): Tile[] {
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
          land.hasTile(tile) &&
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
      .sort(([, a], [, b]) => b - a)
      .slice(0, TRIED_AT_ONCE)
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

  /** Whether an enemy, or the barbarians, are on `tile` or next to it. */
  private isDangerous(player: Player, tile: Tile): boolean {
    return [tile, ...tile.getNeighbours()].some((near) =>
      this._game.units
        .getByTile(near)
        .some((unit: Unit) => isEnemy(player, unit.player(), this._game))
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
  private follow(errand: Errand): boolean {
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
