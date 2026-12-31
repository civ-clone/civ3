import { ArmyUnit, MilitaryLeader, ScientificLeader } from '../../unit/Units';
import {
  FinishBuild,
  FormArmy,
  JoinArmy,
  StartAgeOfScience,
} from '../../leaders/Actions';
import { GoTo, Move, NoOrders } from '../../unit/Actions';
import { armiesOf, joinsArmies, membersOf, roomIn } from '../../unit/lib/army';
import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import { unitEntry } from '../../unit/unitTable';

/** How many shields a great leader is worth spending on, at the least. */
const WORTH_FINISHING = 60;

/** How far a unit comes to join an army, and how strong it must be, as a part of the strongest its player has. */
const JOINS_FROM = 10;
const STRONG_ENOUGH = 0.6;

type OrderType = new (...args: any[]) => Action;

/**
 * What a computer player does with its great leaders and armies: takes a military leader to a city and makes an army of them,
 *  fills it with the best it has near, and only then lets it go to war; and puts a scientific one to work at once.
 */
export class Leaders extends Strategy {
  private _game: Game;

  constructor(game: Game) {
    super(game.rules);

    this._game = game;
  }

  handles(action: PlayerAction): boolean {
    if (!isUnitAction(action)) {
      return false;
    }

    const unit = action.value() as Unit;

    return (
      unit instanceof MilitaryLeader ||
      unit instanceof ScientificLeader ||
      unit instanceof ArmyUnit ||
      (joinsArmies(unit) && this.waiting(unit).length > 0)
    );
  }

  attempt(action: PlayerAction): boolean {
    const unit = action.value() as Unit;

    if (unit instanceof MilitaryLeader || unit instanceof ScientificLeader) {
      return this.lead(unit);
    }

    if (unit instanceof ArmyUnit) {
      // It stays where it was made until it is full: with nobody in it, it couldn't fight at all.
      return this.isWaiting(unit) && this.order(unit, unit.tile(), NoOrders);
    }

    return this.enlist(unit);
  }

  private lead(leader: Unit): boolean {
    const game = this._game,
      here = leader.tile(),
      city = game.cities.getByTile(here);

    if (city === null || city.player() !== leader.player()) {
      return this.goToCity(leader);
    }

    if (this.order(leader, here, FormArmy)) {
      return true;
    }

    const remaining = game.cityBuilds.getByCity(city).remaining();

    return (
      (remaining >= WORTH_FINISHING && this.order(leader, here, FinishBuild)) ||
      this.order(leader, here, StartAgeOfScience) ||
      this.order(leader, here, NoOrders)
    );
  }

  private goToCity(leader: Unit): boolean {
    return this._game.cities
      .getByPlayer(leader.player())
      .filter((city: City): boolean => !city.destroyed())
      .map((city: City): [Tile, number] => [
        city.tile(),
        city.tile().distanceFrom(leader.tile()),
      ])
      .sort(([, a], [, b]) => a - b)
      .slice(0, 3)
      .some(([tile]) => this.goTo(leader, tile));
  }

  /** Whether `army` is in a city with room left in it. */
  private isWaiting(army: Unit): boolean {
    return (
      this._game.cities.getByTile(army.tile())?.player() === army.player() &&
      roomIn(army, this._game) > 0
    );
  }

  /** The armies near `unit` that wait for more, the one with the most in it first. */
  private waiting(unit: Unit): Unit[] {
    return armiesOf(unit.player(), this._game)
      .filter(
        (army) =>
          army.tile().distanceFrom(unit.tile()) <= JOINS_FROM &&
          this.isWaiting(army)
      )
      .sort(
        (a, b) =>
          membersOf(b, this._game).length - membersOf(a, this._game).length
      );
  }

  private enlist(unit: Unit): boolean {
    const { attack, defence } = unitEntry(unit)!,
      own = this._game.units.getByPlayer(unit.player()),
      strongest = Math.max(
        ...own
          .filter(joinsArmies)
          .map((other: Unit): number => unitEntry(other)!.attack)
      );

    if (
      attack < defence ||
      attack < strongest * STRONG_ENOUGH ||
      unit.damage() > 0 ||
      this.isLastInCity(unit)
    ) {
      return false;
    }

    return this.waiting(unit).some((army) =>
      army.tile() === unit.tile()
        ? this.order(unit, unit.tile(), JoinArmy)
        : this.goTo(unit, army.tile())
    );
  }

  /** Whether nobody but armies and `unit` would be left to hold the city it is in. */
  private isLastInCity(unit: Unit): boolean {
    return (
      this._game.cities.getByTile(unit.tile()) !== null &&
      !this._game.units
        .getByTile(unit.tile())
        .some(
          (other: Unit): boolean =>
            other !== unit && (unitEntry(other)?.defence ?? 0) > 0
        )
    );
  }

  private order(unit: Unit, to: Tile, Type: OrderType): boolean {
    const action = unit
      .actions(to)
      .find((candidate) => candidate instanceof Type);

    if (action === undefined) {
      return false;
    }

    const before = this.stateOf(unit);

    unit.action(action);

    // One that did nothing would be given again and again.
    return this.stateOf(unit).some((value, index) => value !== before[index]);
  }

  /** Sends `unit` to `to`. Nobody is offered a journey to the next tile, only the step. */
  private goTo(unit: Unit, to: Tile): boolean {
    return this.order(unit, to, unit.tile().isNeighbourOf(to) ? Move : GoTo);
  }

  private stateOf(unit: Unit): unknown[] {
    return [
      unit.tile(),
      unit.moves().value(),
      unit.active(),
      unit.busy(),
      unit.destroyed(),
    ];
  }
}

export default Leaders;
