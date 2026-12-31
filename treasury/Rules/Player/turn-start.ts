import { UnitUpkeepGame, unitGold, unitUpkeep } from '../../lib/unitUpkeep';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { SmallWonder } from '../../../wonder/SmallWonders';
import Wonder from '@civ-clone/core-wonder/Wonder';
import {
  ITransport,
  isTransport,
} from '@civ-clone/core-unit-transport/Transport';
import isHuman from '../../../difficulty/isHuman';
import { playerBuildings } from '../../../city-improvement/lib/buildings';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../Yields';
import { Land } from '../../../unit/Types';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../../../unit/unitTable';

/** The name the treasury's reports have what the units cost under. */
export const UNIT_UPKEEP = 'unit-upkeep';

/** Whether `unit` is there to fight, guns that only bombard among them. */
const fights = (unit: Unit): boolean => {
  const entry = unitEntry(unit);

  return (
    entry !== null &&
    (entry.attack + entry.defence > 0 || entry.bombard !== undefined)
  );
};

/** The building of `player`'s that costs most to keep: no Wonder, and nothing that brings gold in. */
const dearestBuilding = (
  player: Player,
  game: Pick<Game, 'cities' | 'cityImprovements' | 'playerResearch'>
): CityImprovement | null =>
  playerBuildings(player, game)
    .filter(
      ({ entry, source }) =>
        (entry.upkeep ?? 0) > 0 &&
        entry.taxPercent === undefined &&
        !(source instanceof Wonder) &&
        !(source instanceof SmallWonder)
    )
    .sort((a, b) => b.entry.upkeep! - a.entry.upkeep!)[0]?.source ?? null;

/** Whether another of its player's can hold the tile `unit` is on: on land, somebody on foot or on wheels. */
const isRelieved = (unit: Unit, { units }: Pick<Game, 'units'>): boolean =>
  units
    .getByTile(unit.tile())
    .some(
      (other) =>
        other !== unit &&
        !other.destroyed() &&
        other.player() === unit.player() &&
        (other instanceof Land || !unit.tile().isLand()) &&
        !other.hasTrait(NonCombatant) &&
        other.defence().value() > 0
    );

/** How much would be missed with a unit, the least first. */
const enum Use {
  /** It fights, and somebody else holds its tile. */
  spare,
  /** It fights. */
  fighter,
  /** Workers, Settlers, a ship with anybody aboard, who would go down with it, an army or a nuclear weapon. */
  needed,
}

const useOf = (unit: Unit, game: Pick<Game, 'units'>): Use =>
  !fights(unit) ||
  (isTransport(unit) && (unit as unknown as ITransport).hasCargo())
    ? Use.needed
    : isRelieved(unit, game)
    ? Use.spare
    : Use.fighter;

/**
 * Which of `paidFor` goes when the gold runs out, and how many, isn't known. Ours is one a turn: the least of `Use`, and of
 *  those the one that cost the least to make, the worse defender first. Workers cost less than nearly anybody, and nobody
 *  could pay for more without them.
 */
const leastUseful = (
  paidFor: Unit[],
  game: Pick<Game, 'units'>
): [Unit, Use] => {
  const uses = new Map<Unit, Use>(
    paidFor.map((unit) => [unit, useOf(unit, game)])
  );
  const [lost] = [...paidFor].sort(
    (a, b) =>
      uses.get(a)! - uses.get(b)! ||
      (unitEntry(a)?.cost ?? 0) - (unitEntry(b)?.cost ?? 0) ||
      (unitEntry(a)?.defence ?? 0) - (unitEntry(b)?.defence ?? 0)
  );

  return [lost, uses.get(lost)!];
};

/** After the cities' gold is in (the trade rates' `TurnStart` is `High`), a player pays for the units they keep. */
export const getRules = (
  game: UnitUpkeepGame &
    Pick<
      Game,
      | 'cityImprovements'
      | 'engine'
      | 'playerResearch'
      | 'playerTreasuries'
      | 'turn'
      | 'units'
    >
): TurnStart[] => [
  new TurnStart(
    'civ3-treasury:player/turn-start/unit-upkeep',
    new Effect((player: Player): void => {
      const upkeep = unitUpkeep(player, game),
        due = unitGold(upkeep);

      if (due === 0) {
        return;
      }

      const treasury = game.playerTreasuries.getByPlayerAndType(player, Gold);

      if (treasury.value() >= due) {
        treasury.subtract(new Gold(due, UNIT_UPKEEP));

        return;
      }

      treasury.set(0);

      // A computer player gives up a building and a unit in turn, but no building while it has units to spare; people give
      //  up all the buildings they can first.
      const [lost, use] = leastUseful(upkeep.paidFor, game),
        building =
          isHuman(player, game.clients) ||
          (game.turn.value() % 2 === 0 && use !== Use.spare)
            ? dearestBuilding(player, game)
            : null;

      if (building !== null) {
        const city = building.city();

        game.cityImprovements.unregister(building);
        game.engine.emit('city:unsupported-improvement', city, building);

        return;
      }

      // Not `unit:unsupported`, which is told by the city that kept it: here the treasury does, whatever its city.
      game.engine.emit('unit:unpaid', lost);
      lost.destroy();
    })
  ),
];

export default getRules;
