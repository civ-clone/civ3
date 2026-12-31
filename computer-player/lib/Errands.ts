import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { Game } from '@civ-clone/core-game';
import LandMass from '@civ-clone/core-world/LandMass';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { Workers } from '../../unit/Units';
import isHuman from '../../difficulty/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';

/** How long one is tried for, how long until one given up is tried again, and how often anything to go for is looked for. */
export const TRIED_FOR = 80;
export const GIVEN_UP_FOR = 40;
export const LOOKED_FOR_EVERY = 5;

/** How many are tried, best first, for one that can be reached: a way that isn't there takes longest to look for. */
export const TRIED_AT_ONCE = 3;

/** How many cities each of the workers a player keeps has to see to, at the most, while others are away. */
export const CITIES_PER_WORKER = 4;

export const keptFor = (
  player: Player,
  { cities }: Pick<Game, 'cities'>
): number => Math.ceil(cities.getByPlayer(player).length / CITIES_PER_WORKER);

/** What a player's workers are about: who goes, where, and since when. */
export interface Errand {
  site: Tile;
  since: number;
  workers: Unit;
}

const KEYS = 'civ3-computer-player:errand';

/** The errands one of `player`'s workers can be away on, of whatever kind. */
type Kind = 'barricade' | 'colony' | 'radar-tower';

const kinds: Kind[] = ['barricade', 'colony', 'radar-tower'];

const keyOf = (kind: Kind, player: Player): string =>
  generateKey(`${KEYS}/${kind}`, player);

/** Which of `player`'s workers are away on an errand. */
const awayOf = (
  player: Player,
  { strategyNotes }: Pick<Game, 'strategyNotes'>
): Unit[] =>
  kinds
    .map((kind) => strategyNotes.getByKey<Errand>(keyOf(kind, player)))
    .flatMap((note) => (note ? [note.value().workers] : []));

/**
 * What a computer player sends one of its workers away to do, one at a time of each kind, and which may use them up: so it
 *  never sends those it can't spare, nor any that are away already.
 */
export abstract class Errands<E extends Errand = Errand> extends Strategy {
  protected _game: Game;
  private _givenUp: WeakMap<Player, Map<Tile, number>> = new WeakMap();
  // Where nobody could get to when it was last looked for, so that the next look tries what comes after.
  private _unreached: WeakMap<Player, Set<Tile>> = new WeakMap();
  private _looked: WeakMap<Player, Map<LandMass, number>> = new WeakMap();

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  protected abstract kind(): Kind;

  /** How many workers `player` keeps, that aren't away. */
  protected abstract kept(player: Player): number;

  /** Whether `player` still has a use for `site`, and could go there. */
  protected abstract isWorthwhile(player: Player, site: Tile): boolean;

  /** Where on `land` one could go, best first, but for any given up lately (`isGivenUp`). */
  protected abstract sitesFor(workers: Unit, land: LandMass): Tile[];

  /** Does the next thing towards it, and says whether there was one to do. */
  protected abstract follow(errand: E): boolean;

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

  protected isGivenUp(player: Player, site: Tile): boolean {
    return (
      this._game.turn.value() -
        (this._givenUp.get(player)?.get(site) ?? -Infinity) <=
      GIVEN_UP_FOR
    );
  }

  /** The one `player`'s workers are on already, if it can still be done. */
  private errandOf(player: Player): E | null {
    const errand =
      this._game.strategyNotes
        .getByKey<E>(keyOf(this.kind(), player))
        ?.value() ?? null;

    if (errand === null) {
      return null;
    }

    // It is done, or something became of them.
    if (errand.workers.destroyed() || errand.workers.player() !== player) {
      this.forget(player);

      return null;
    }

    if (
      !this.isWorthwhile(player, errand.site) ||
      this._game.turn.value() - errand.since > TRIED_FOR
    ) {
      this.giveUp(player, errand.site);
      // Or they'd go on with what they were told to do.
      errand.workers.activate();

      return null;
    }

    return errand;
  }

  private forget(player: Player): void {
    const note = this._game.strategyNotes.getByKey(keyOf(this.kind(), player));

    if (note) {
      this._game.strategyNotes.unregister(note);
    }
  }

  private giveUp(player: Player, site: Tile): void {
    const given = this._givenUp.get(player) ?? new Map<Tile, number>();

    this.forget(player);
    this._givenUp.set(player, given.set(site, this._game.turn.value()));
  }

  /** Finds somewhere for `workers` to go, where there's anywhere, and has them start. */
  private setOut(workers: Unit): boolean {
    const game = this._game,
      player = workers.player(),
      since = game.turn.value(),
      land = game.landMasses.getByTile(workers.tile()),
      looked = this._looked.get(player) ?? new Map<LandMass, number>();

    if (
      land === null ||
      since - (looked.get(land) ?? -Infinity) < LOOKED_FOR_EVERY
    ) {
      return false;
    }

    const away = awayOf(player, game);

    if (
      away.includes(workers) ||
      game.units
        .getByPlayer(player)
        .filter((unit) => unit instanceof Workers && !away.includes(unit))
        .length <= this.kept(player)
    ) {
      return false;
    }

    this._looked.set(player, looked.set(land, since));

    return this.nextOf(player, this.sitesFor(workers, land)).some((site) => {
      const errand = { site, since, workers } as E;

      if (!this.follow(errand)) {
        this._unreached.get(player)!.add(site);

        return false;
      }

      // Done already, by any who stood there.
      if (!workers.destroyed()) {
        game.strategyNotes.replace(
          new StrategyNote<E>(keyOf(this.kind(), player), errand)
        );
      }

      return true;
    });
  }

  /** The few of `sites` to try now: the best that nobody failed to get to at a look before, or of them all once they have. */
  private nextOf(player: Player, sites: Tile[]): Tile[] {
    const unreached = this._unreached.get(player) ?? new Set<Tile>(),
      untried = sites.filter((site) => !unreached.has(site));

    this._unreached.set(player, unreached);

    if (untried.length === 0) {
      sites.forEach((site) => unreached.delete(site));
    }

    return (untried.length === 0 ? sites : untried).slice(0, TRIED_AT_ONCE);
  }
}

export default Errands;
