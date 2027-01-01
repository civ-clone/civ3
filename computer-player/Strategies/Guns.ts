import { citiesByLand, enemyCities, nearest } from '../lib/front';
import { goTo, order } from '../lib/orders';
import { NoOrders } from '../../unit/Actions';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../unit/Types';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { isGuarded } from '../lib/garrison';
import { isGun } from '../lib/guns';
import isEnemy from '../../bombard/lib/enemies';
import isHuman from '../../difficulty/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';

/** How near an enemy's city one of ours is, in tiles, to keep guns in, and how many. */
export const NEAR_THE_FRONT = 10;
export const GUNS_A_CITY = 2;

/** The furthest, in tiles, a gun goes by itself, and how far out of its way an enemy is that could still take it. */
const FURTHEST = 20;
const OUT_OF_THE_WAY = 4;

/** How many cities a gun tries to get to before it stays where it is: looking for a way is slow. */
const TRIES = 3;

/**
 * Where a computer player keeps its guns: with somebody to guard them, in the cities nearest the enemy's, from where they fire
 *  on whoever comes near (`Bombardment`, asked first) and on whoever attacks. The original's mostly do too, and don't bring
 *  them along to take a city.
 */
export class Guns extends Strategy {
  private _game: Game;

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      isUnitAction(action) &&
      isGun(action.value() as Unit) &&
      !isHuman(action.value().player(), this._game.clients)
    );
  }

  attempt(action: PlayerAction): boolean {
    const gun = action.value() as Unit,
      here = gun.tile();

    return (
      this.postsFor(gun).some((tile) => goTo(gun, tile)) ||
      // Never dug in, which is for good: it's asked again next turn, and digging in adds nothing to a defence of none.
      order(gun, here, NoOrders)
    );
  }

  /** The cities `gun` would be of more use in than where it is, the best first. */
  private postsFor(gun: Unit): Tile[] {
    const game = this._game,
      player = gun.player(),
      here = gun.tile(),
      theirs = enemyCities(player, game),
      isPost = (tile: Tile): boolean => isGuarded(tile, player, game),
      needs = (tile: Tile): boolean =>
        nearest(tile, theirs) <= NEAR_THE_FRONT &&
        game.units
          .getByTile(tile)
          .filter(
            (other) =>
              other !== gun &&
              !other.destroyed() &&
              other.player() === player &&
              isGun(other)
          ).length < GUNS_A_CITY,
      atHome = game.cities.getByTile(here)?.player() === player;

    if (atHome && (theirs.length === 0 || (needs(here) && isPost(here)))) {
      return [];
    }

    const posts = citiesByLand(player, here, game)
      .map((city) => city.tile())
      .filter(
        (tile) =>
          tile !== here &&
          (needs(tile) || !atHome) &&
          tile.distanceFrom(here) <= FURTHEST &&
          isPost(tile)
      );

    if (posts.length === 0) {
      return [];
    }

    // It goes by itself, and whoever meets it on the way has it.
    const raiders = game.units
        .filter(
          (other) =>
            other instanceof Land &&
            !other.destroyed() &&
            other.attack().value() > 0 &&
            isEnemy(player, other.player(), game)
        )
        .map((other) => other.tile()),
      isSafe = (tile: Tile): boolean =>
        !raiders.some(
          (raider) =>
            raider.distanceFrom(here) + raider.distanceFrom(tile) <=
            here.distanceFrom(tile) + OUT_OF_THE_WAY
        );

    return posts
      .filter((tile) => !atHome || isSafe(tile))
      .sort(
        (a, b) =>
          Number(needs(b)) - Number(needs(a)) ||
          a.distanceFrom(here) - b.distanceFrom(here)
      )
      .slice(0, TRIES);
  }
}

export default Guns;
