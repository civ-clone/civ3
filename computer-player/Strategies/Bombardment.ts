import {
  Target,
  bombardTargets,
  hitChance,
  targetsOn,
} from '../../bombard/lib/targets';
import { bombardRange, isAircraft } from '../../bombard/lib/aircraft';
import AirSuperiority from '../../bombard/AirSuperiority';
import Bombard from '../../bombard/Bombard';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Rebase from '../../bombard/Rebase';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { basesFor } from '../../bombard/lib/bases';
import inSight from '../../bombard/lib/sight';
import isEnemy from '../../bombard/lib/enemies';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import { unitEntry } from '../../unit/unitTable';

/** How much a computer player wants to hit each kind of target. */
const worth: Record<Target['kind'], number> = {
  unit: 4,
  building: 2,
  citizen: 2,
  improvement: 1,
};

/** What a computer player does with what bombards: fires on the best target it sees in reach, and else, with an aircraft,
 *  bases it where the war is, or keeps it ready to meet the enemy's. */
export class Bombardment extends Strategy {
  private _game: Game;

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return isUnitAction(action) && bombardRange(action.value()) > 0;
  }

  attempt(action: PlayerAction): boolean {
    const unit = action.value() as Unit,
      game = this._game,
      strength = unitEntry(unit)!.bombard!.strength,
      seen = inSight(unit.player(), game),
      scoreOf = (tile: Tile): number =>
        Math.max(
          ...targetsOn(unit, tile, game).map(
            ([target]) =>
              worth[target.kind] * hitChance(strength, target.defence)
          )
        ),
      [target] = bombardTargets(unit, game, (tile) => seen.has(tile))
        .map((tile): [Tile, number] => [tile, scoreOf(tile)])
        .sort(([, a], [, b]) => b - a);

    if (target !== undefined && this.order(unit, target[0], Bombard)) {
      return true;
    }

    if (!isAircraft(unit)) {
      return false;
    }

    const base = this.nearerBase(unit);

    return (
      (base !== null && this.order(unit, base, Rebase)) ||
      this.order(unit, unit.tile(), AirSuperiority)
    );
  }

  /** The base from which `unit` would reach a city of an enemy's, if it reaches none from where it is. */
  private nearerBase(unit: Unit): Tile | null {
    const game = this._game,
      cities = game.cities
        .filter(
          (city: City): boolean =>
            !city.destroyed() && isEnemy(unit.player(), city.player(), game)
        )
        .map((city: City): Tile => city.tile()),
      nearest = (tile: Tile): number =>
        Math.min(...cities.map((city) => tile.distanceFrom(city)), Infinity),
      now = nearest(unit.tile());

    if (cities.length === 0 || now <= bombardRange(unit)) {
      return null;
    }

    const [best] = basesFor(unit, game)
      .map((tile): [Tile, number] => [tile, nearest(tile)])
      .sort(([, a], [, b]) => a - b);

    return best !== undefined && best[1] < now ? best[0] : null;
  }

  private order(
    unit: Unit,
    to: Tile,
    Type: typeof Bombard | typeof Rebase | typeof AirSuperiority
  ): boolean {
    const action = unit
      .actions(to)
      .find((candidate) => candidate instanceof Type);

    if (action === undefined) {
      return false;
    }

    unit.action(action);

    return true;
  }
}

export default Bombardment;
