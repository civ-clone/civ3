import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { NoOrders } from '../../unit/Actions';
import NuclearAttack from '@civ-clone/base-unit-action-nuclear-attack/NuclearAttack';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { hasVendetta } from '@civ-clone/library-diplomacy/lib/holds';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import {
  nuclearRange,
  nuclearTargets,
  stoppedChance,
} from '../../bombard/lib/nuclear';
import isEnemy from '../../bombard/lib/enemies';
import stepsBetween from '../../unit/lib/steps';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';

/** The least people a city must have to be worth one. */
export const WORTH_A_MISSILE = 5;

/**
 * What a computer player does with a nuclear weapon: sends it at the biggest city in reach of an enemy that has such
 *  weapons too, or that has wronged it, where nothing of its own or of anybody it isn't at war with is caught in the blast.
 *  With no such city, it keeps it where it is: whatever else moves units would send it at the first enemy beside it.
 */
export class NuclearWeapons extends Strategy {
  private _game: Game;

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return isUnitAction(action) && nuclearRange(action.value() as Unit) > 0;
  }

  attempt(action: PlayerAction): boolean {
    const unit = action.value() as Unit,
      game = this._game,
      player = unit.player(),
      spared = [...game.cities.entries(), ...game.units.entries()]
        .filter(
          (item: City | Unit) =>
            item !== unit &&
            !item.destroyed() &&
            !isEnemy(player, item.player(), game) &&
            // Not for a submarine nobody has found.
            (!(item instanceof Unit) || isSeenBy(item, player, game.rules))
        )
        .map((item: City | Unit): Tile => item.tile()),
      worth = (tile: Tile): number => {
        const city = game.cities.getByTile(tile);

        return city === null ||
          !this.wouldStrike(player, city.player()) ||
          spared.some((other) => stepsBetween(other, tile) <= 1)
          ? 0
          : this.sizeOf(city) * (1 - stoppedChance(unit, tile, game));
      },
      [target] = nuclearTargets(unit, game)
        .map((tile): [Tile, number] => [tile, worth(tile)])
        .filter(([, value]) => value > 0)
        .sort(([, a], [, b]) => b - a),
      strike =
        target &&
        unit
          .actions(target[0])
          .find((candidate) => candidate instanceof NuclearAttack);

    if (strike) {
      unit.action(strike);

      return true;
    }

    unit.action(
      new NoOrders(unit.tile(), unit.tile(), unit, this.ruleRegistry())
    );

    return true;
  }

  private sizeOf(city: City): number {
    const size = this._game.cityGrowth.getByCity(city).size();

    return size < WORTH_A_MISSILE ? 0 : size;
  }

  private wouldStrike(player: Player, enemy: Player): boolean {
    return (
      hasVendetta(player, enemy, this._game.interactions) ||
      this._game.units
        .getByPlayer(enemy)
        .some((unit) => !unit.destroyed() && nuclearRange(unit) > 0)
    );
  }
}

export default NuclearWeapons;
