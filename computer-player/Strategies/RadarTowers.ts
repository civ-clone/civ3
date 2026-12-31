import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { goTo, order } from '../lib/orders';
import {
  hasRadar,
  mayBuild,
  structureTable,
} from '../../structures/lib/structures';
import { BuildRadarTower } from '../../structures/Actions';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { RadarTower } from '../../structures/Structures';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { Workers } from '../../unit/Units';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isDangerous } from '../lib/danger';
import isEnemy from '../../bombard/lib/enemies';
import isHuman from '../../difficulty/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';

/** A city this near one of an enemy's, in tiles, is at the front. */
export const FRONT = 8;

const [entry] = structureTable.filter(
  ({ structure }) => structure === RadarTower
);

/** Who is putting one up, and where. */
interface Errand {
  site: Tile;
  workers: Unit;
}

/**
 * How a computer player at war puts up Radar Towers: beside its cities nearest the enemy, one at a time. Whoever builds
 *  one is used up, so it never sends the last of its workers.
 */
export class RadarTowers extends Strategy {
  private _game: Game;

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      isUnitAction(action) &&
      action.value() instanceof Workers &&
      !isHuman(action.player(), this._game.clients) &&
      this._game.playerResearch
        .getByPlayer(action.player())
        .completed(entry.advance)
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

    this.forget(workers.player());

    return false;
  }

  private noteKey(player: Player): string {
    return generateKey('civ3-computer-player:radar-tower', player);
  }

  private forget(player: Player): void {
    const note = this._game.strategyNotes.getByKey(this.noteKey(player));

    if (note) {
      this._game.strategyNotes.unregister(note);
    }
  }

  /** The one `player` is putting up already, if it can still be done. */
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
      !this.isSite(player, errand.site)
    ) {
      this.forget(player);

      return null;
    }

    return errand;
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

  private setOut(workers: Unit): boolean {
    const game = this._game,
      player = workers.player(),
      here = workers.tile(),
      land = game.landMasses.getByTile(here);

    if (
      land === null ||
      game.units.getByPlayer(player).filter((unit) => unit instanceof Workers)
        .length < 2
    ) {
      return false;
    }

    return this.front(player).some((city) =>
      city
        .tile()
        .getNeighbours()
        .filter((tile) => land.hasTile(tile) && this.isSite(player, tile))
        .sort((a, b) => a.distanceFrom(here) - b.distanceFrom(here))
        .slice(0, 1)
        .some((site) => {
          const errand = { site, workers };

          if (!this.follow(errand)) {
            return false;
          }

          if (!workers.destroyed()) {
            game.strategyNotes.replace(
              new StrategyNote<Errand>(this.noteKey(player), errand)
            );
          }

          return true;
        })
    );
  }

  private follow({ site, workers }: Errand): boolean {
    return workers.tile() === site
      ? order(workers, site, BuildRadarTower)
      : goTo(workers, site);
  }
}

export default RadarTowers;
