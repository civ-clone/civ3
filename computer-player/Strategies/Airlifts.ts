import airlifted from '@civ-clone/base-unit-action-airlift/lib/airlifted';
import { canLeave, isGuard } from '../lib/garrison';
import { enemyCities, nearest } from '../lib/front';
import { Airlift } from '@civ-clone/base-unit-action-airlift/Airlift';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../unit/Types';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import { hasAirport } from '../../airborne/lib/drops';
import isHuman from '../../difficulty/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import { order } from '../lib/orders';
import { unitEntry } from '../../unit/unitTable';

/** How much nearer the enemy, in tiles, somewhere has to be to be worth flying to. */
//  Further than anybody comes back to join an army (`Leaders`).
export const WORTH_FLYING = 12;

/**
 * How a computer player at war gets those who attack to it: by air, from an Airport far from the enemy's cities to one nearer.
 *  Those better at holding a city are left to do that.
 */
export class Airlifts extends Strategy {
  private _game: Game;

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    if (!isUnitAction(action)) {
      return false;
    }

    const unit = action.value() as Unit,
      entry = unitEntry(unit),
      city = this._game.cities.getByTile(unit.tile());

    return (
      unit instanceof Land &&
      entry !== null &&
      entry.attack > 0 &&
      !isGuard(unit) &&
      unit.damage() === 0 &&
      city !== null &&
      city.player() === unit.player() &&
      !isHuman(unit.player(), this._game.clients) &&
      this.isReady(city)
    );
  }

  attempt(action: PlayerAction): boolean {
    const game = this._game,
      unit = action.value() as Unit,
      here = unit.tile(),
      theirs = enemyCities(unit.player(), game),
      now = nearest(here, theirs);

    if (
      theirs.length === 0 ||
      !canLeave(unit, game.cities.getByTile(here)!, game)
    ) {
      return false;
    }

    return game.cities
      .getByPlayer(unit.player())
      .filter((city) => !city.destroyed() && this.isReady(city))
      .map((city) => city.tile())
      .filter((tile) => nearest(tile, theirs) + WORTH_FLYING <= now)
      .sort((a, b) => nearest(a, theirs) - nearest(b, theirs))
      .some((tile) => order(unit, tile, Airlift));
  }

  /** Whether `city` has an Airport nobody has flown from or to this turn: an order looks at every way there, and is slow. */
  private isReady(city: City): boolean {
    const { pendingEffects, turn } = this._game;

    return (
      hasAirport(city, this._game) &&
      !airlifted(city, { pendingEffectRegistry: pendingEffects, turn })
    );
  }
}

export default Airlifts;
