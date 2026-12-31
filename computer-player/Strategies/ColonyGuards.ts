import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { canLeave, isGuard } from '../lib/garrison';
import { goTo, order } from '../lib/orders';
import Colony from '../../colonies/Colony';
import { Fortify } from '../../unit/Actions';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import isHuman from '../../difficulty/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';

/** How far from its colony a guard is found, in tiles, and how long it's given to get there. */
export const FROM_WITHIN = 12;
export const ON_THE_WAY_FOR = 30;

/** Who is on their way to a colony, and since when. */
interface Posting {
  guard: Unit;
  since: number;
  site: Tile;
}

const keyOf = (player: Player): string =>
  generateKey('civ3-computer-player:colony-guard', player);

/**
 * How a computer player keeps its colonies, which anybody at war with it who gets to one destroys: it sends each a guard from
 *  a city that can spare one, one at a time, and has them stay.
 */
export class ColonyGuards extends Strategy {
  private _colonies: WeakMap<Player, { turn: number; tiles: Tile[] }> =
    new WeakMap();
  private _game: Game;
  // Where nobody could get to, and when that was.
  private _unreached: WeakMap<Player, Map<Tile, number>> = new WeakMap();

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      isUnitAction(action) &&
      isGuard(action.value()) &&
      !isHuman(action.player(), this._game.clients) &&
      (this.coloniesOf(action.player()).length > 0 ||
        // To call off somebody on their way to the last one.
        this._game.strategyNotes.getByKey(keyOf(action.player())) !== undefined)
    );
  }

  attempt(action: PlayerAction): boolean {
    const unit = action.value() as Unit,
      player = unit.player(),
      here = unit.tile(),
      posting = this.postingOf(player);

    if (posting?.guard === unit) {
      if (here !== posting.site && goTo(unit, posting.site)) {
        return true;
      }

      this.forget(player);

      if (here !== posting.site) {
        this.giveUp(player, posting.site);

        return false;
      }
    }

    if (this.coloniesOf(player).includes(here)) {
      // Nobody else there keeps it better than this one would.
      return !this.isGuarded(here, player, unit) && order(unit, here, Fortify);
    }

    if (posting !== null || !this.canBeSpared(unit)) {
      return false;
    }

    const land = this._game.landMasses.getByTile(here),
      [site] = this.coloniesOf(player)
        .filter(
          (tile) =>
            land?.hasTile(tile) &&
            tile.distanceFrom(here) <= FROM_WITHIN &&
            !this.isGivenUp(player, tile) &&
            !this.isGuarded(tile, player)
        )
        .sort((a, b) => a.distanceFrom(here) - b.distanceFrom(here));

    if (site === undefined) {
      return false;
    }

    if (!goTo(unit, site)) {
      this.giveUp(player, site);

      return false;
    }

    this._game.strategyNotes.replace(
      new StrategyNote<Posting>(keyOf(player), {
        guard: unit,
        since: this._game.turn.value(),
        site,
      })
    );

    return true;
  }

  /** Looked for once a turn, as there can be thousands of improvements to look through. */
  private coloniesOf(player: Player): Tile[] {
    const { tileImprovements, turn } = this._game,
      known = this._colonies.get(player);

    if (known?.turn === turn.value()) {
      return known.tiles;
    }

    const tiles = tileImprovements
      .filter(
        (improvement) =>
          improvement instanceof Colony && improvement.player() === player
      )
      .map((colony) => colony.tile());

    this._colonies.set(player, { turn: turn.value(), tiles });

    return tiles;
  }

  private isGuarded(
    tile: Tile,
    player: Player,
    but: Unit | null = null
  ): boolean {
    return this._game.units
      .getByTile(tile)
      .some(
        (unit) =>
          unit !== but &&
          !unit.destroyed() &&
          unit.player() === player &&
          isGuard(unit)
      );
  }

  private canBeSpared(unit: Unit): boolean {
    const city = this._game.cities.getByTile(unit.tile());

    return city !== null && canLeave(unit, city, this._game);
  }

  private isGivenUp(player: Player, site: Tile): boolean {
    return (
      this._game.turn.value() -
        (this._unreached.get(player)?.get(site) ?? -Infinity) <=
      ON_THE_WAY_FOR
    );
  }

  private giveUp(player: Player, site: Tile): void {
    this._unreached.set(
      player,
      (this._unreached.get(player) ?? new Map<Tile, number>()).set(
        site,
        this._game.turn.value()
      )
    );
  }

  private forget(player: Player): void {
    const note = this._game.strategyNotes.getByKey(keyOf(player));

    if (note) {
      this._game.strategyNotes.unregister(note);
    }
  }

  /** Whoever is on their way, while there's still a colony for them to go to. */
  private postingOf(player: Player): Posting | null {
    const posting =
      this._game.strategyNotes.getByKey<Posting>(keyOf(player))?.value() ??
      null;

    if (posting === null) {
      return null;
    }

    const { guard, since, site } = posting,
      late = this._game.turn.value() - since > ON_THE_WAY_FOR;

    if (
      !late &&
      !guard.destroyed() &&
      guard.player() === player &&
      this.coloniesOf(player).includes(site) &&
      !this.isGuarded(site, player, guard)
    ) {
      return posting;
    }

    this.forget(player);

    if (late) {
      this.giveUp(player, site);
    }

    if (!guard.destroyed() && guard.player() === player) {
      // Or it would go on with what it was told to do.
      guard.activate();
    }

    return null;
  }
}

export default ColonyGuards;
