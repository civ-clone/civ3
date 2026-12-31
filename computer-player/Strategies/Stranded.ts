import { unitGold, unitUpkeep } from '../../treasury/lib/unitUpkeep';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import Colony from '../../colonies/Colony';
import { Disband } from '../../unit/Actions';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../unit/Types';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Structure from '../../structures/Structure';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import isHuman from '../../difficulty/isHuman';
import isOutOfDate from '../lib/outOfDate';
import { order } from '../lib/orders';

/** How many turns a unit stays where it is before its player takes it to be stranded. */
export const STRANDED_FOR = 20;

/**
 * What a computer player lets go of: Settlers that have found nowhere to settle and no city to join, and fighters it pays
 *  for that better ones have replaced, left out in the open. A ship put them ashore where another's borders came to be,
 *  as a rule, and none will come back for them.
 */
export class Stranded extends Strategy {
  private _game: Game;
  // Not saved: after a game is loaded they are given as long again.
  private _since: WeakMap<Unit, [tile: Tile, turn: number]> = new WeakMap();

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      action instanceof BeforeTurn &&
      !isHuman(action.player(), this._game.clients)
    );
  }

  attempt(action: PlayerAction): boolean {
    const player = action.player() as Player;

    return (
      this._game.units
        .getByPlayer(player)
        .filter((unit: Unit): boolean => this.isStranded(unit))
        // Asked for each, as every one that goes is one fewer to pay for.
        .filter(
          (unit: Unit): boolean =>
            (unit.hasTrait(FoundsCities) || this.pays(player)) &&
            order(unit, unit.tile(), Disband)
        ).length > 0
    );
  }

  private pays(player: Player): boolean {
    return unitGold(unitUpkeep(player, this._game)) > 0;
  }

  private isStranded(unit: Unit): boolean {
    const turn = this._game.turn.value(),
      tile = unit.tile(),
      known = this._since.get(unit);

    if (
      unit.destroyed() ||
      unit.busy() instanceof Stowed ||
      !(unit.hasTrait(FoundsCities) || this.isLeftOut(unit))
    ) {
      this._since.delete(unit);

      return false;
    }

    if (known === undefined || known[0] !== tile) {
      this._since.set(unit, [tile, turn]);

      return false;
    }

    return turn - known[1] >= STRANDED_FOR;
  }

  /** Whether `unit` is an out-of-date fighter outside a city, on a tile with nothing of its player's to guard. */
  private isLeftOut(unit: Unit): boolean {
    const { cities, playerResearch, tileImprovements } = this._game,
      tile = unit.tile();

    return (
      unit instanceof Land &&
      cities.getByTile(tile) === null &&
      isOutOfDate(unit, { playerResearch }) &&
      !tileImprovements
        .getByTile(tile)
        .some(
          (improvement) =>
            improvement instanceof Colony || improvement instanceof Structure
        )
    );
  }
}

export default Stranded;
