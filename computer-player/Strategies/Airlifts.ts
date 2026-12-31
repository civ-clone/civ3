import { LEFT_IN_CITY, isGuard } from './ColonyGuards';
import { enemyCities, nearest } from '../lib/front';
import { Airlift } from '@civ-clone/base-unit-action-airlift/Airlift';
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
export const WORTH_FLYING = 10;

/** How a computer player at war gets its troops to it: by air, from an Airport far from the enemy's cities to one nearer. */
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
      entry.attack + entry.defence > 0 &&
      city !== null &&
      city.player() === unit.player() &&
      !isHuman(unit.player(), this._game.clients) &&
      hasAirport(city, this._game)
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
      game.units
        .getByTile(here)
        .filter((other) => other !== unit && isGuard(other)).length <
        LEFT_IN_CITY
    ) {
      return false;
    }

    // One of them may have flown somebody already this turn.
    return game.cities
      .getByPlayer(unit.player())
      .filter((city) => !city.destroyed() && hasAirport(city, game))
      .map((city) => city.tile())
      .filter((tile) => nearest(tile, theirs) + WORTH_FLYING <= now)
      .sort((a, b) => nearest(a, theirs) - nearest(b, theirs))
      .some((tile) => order(unit, tile, Airlift));
  }
}

export default Airlifts;
