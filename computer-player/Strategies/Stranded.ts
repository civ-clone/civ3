import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { unitGold, unitUpkeep } from '../../treasury/lib/unitUpkeep';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import { citySiteWorth } from '@civ-clone/base-strategy-ai/Rules/CitySite';
import Colony from '../../colonies/Colony';
import { Disband } from '../../unit/Actions';
import { Fortress } from '../../world/TileImprovements';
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
import { unitEntry } from '../../unit/unitTable';

/** How many turns a unit stays where it is before its player takes it to be stranded. */
export const STRANDED_FOR = 20;

/** Where a unit that may be stranded is, and since when. */
interface Wait {
  since: number;
  tile: Tile;
  unit: Unit;
}

/**
 * What a computer player lets go of: Settlers that go nowhere, but for those in a port with somewhere left to sail to;
 *  and what it pays for of its out-of-date units (Scouts too) left out in the open. A ship put them ashore where
 *  another's borders came to be, as a rule, and none will come back for them.
 */
export class Stranded extends Strategy {
  private _game: Game;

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
    const { cities, strategyNotes, turn, units } = this._game,
      player = action.player() as Player;

    // Those with nowhere to live have only these.
    if (cities.getByPlayer(player).length === 0) {
      return false;
    }

    const key = generateKey('civ3-computer-player:stranded', player),
      before = new Map(
        (strategyNotes.getByKey<Wait[]>(key)?.value() ?? []).map((wait) => [
          wait.unit,
          wait,
        ])
      ),
      waits = units
        .getByPlayer(player)
        .filter((unit: Unit): boolean => this.mayBeStranded(unit))
        .map((unit: Unit): Wait => {
          const wait = before.get(unit);

          return wait?.tile === unit.tile()
            ? wait
            : { since: turn.value(), tile: unit.tile(), unit };
        }),
      left = waits.filter(
        ({ since, unit }): boolean =>
          !(
            turn.value() - since >= STRANDED_FOR &&
            // Asked for each, as every one that goes is one fewer to pay for.
            (unit.hasTrait(FoundsCities)
              ? !this.mayYetSail(unit)
              : unitGold(unitUpkeep(player, this._game)) > 0) &&
            order(unit, unit.tile(), Disband)
          )
      );

    strategyNotes.replace(new StrategyNote<Wait[]>(key, left));

    return left.length < waits.length;
  }

  private mayBeStranded(unit: Unit): boolean {
    return (
      !unit.destroyed() &&
      !(unit.busy() instanceof Stowed) &&
      (unit.hasTrait(FoundsCities) || this.isLeftOut(unit))
    );
  }

  /** Whether `unit` is in a port, where a ship may be on its way or being built, with a place to settle left somewhere. */
  private mayYetSail(unit: Unit): boolean {
    const { cities, playerWorlds, rules } = this._game,
      player = unit.player(),
      tile = unit.tile();

    return (
      cities.getByTile(tile) !== null &&
      tile.getNeighbours().some((near) => near.isWater()) &&
      playerWorlds
        .getByPlayer(player)
        .entries()
        .some(
          (known) =>
            known.isLand() &&
            citySiteWorth(rules, player, known.tile()) !== null
        )
    );
  }

  /** Whether `unit` is out of date and outside a city, on a tile with nothing of its player's to hold. */
  private isLeftOut(unit: Unit): boolean {
    const { cities, playerResearch, tileImprovements } = this._game,
      tile = unit.tile();

    return (
      unit instanceof Land &&
      cities.getByTile(tile) === null &&
      // Artillery does its work from where it stands.
      !unitEntry(unit)?.bombard?.range &&
      isOutOfDate(unit, { playerResearch }) &&
      !tileImprovements
        .getByTile(tile)
        .some((improvement) =>
          [Colony, Fortress, Structure].some(
            (Type) => improvement instanceof Type
          )
        )
    );
  }
}

export default Stranded;
