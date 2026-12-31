import { UnitUpkeepGame, unitGold, unitUpkeep } from '../../lib/unitUpkeep';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { SmallWonder } from '../../../wonder/SmallWonders';
import Wonder from '@civ-clone/core-wonder/Wonder';
import isHuman from '../../../difficulty/isHuman';
import { playerBuildings } from '../../../city-improvement/lib/buildings';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../Yields';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../../../unit/unitTable';

/** The name the treasury's reports have what the units cost under. */
export const UNIT_UPKEEP = 'unit-upkeep';

const fights = (unit: Unit): boolean => {
  const entry = unitEntry(unit);

  return entry !== null && entry.attack + entry.defence > 0;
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

/** Whether `unit` is one that fights, and another there can hold its tile. */
const isSpare = (unit: Unit, { units }: Pick<Game, 'units'>): boolean =>
  fights(unit) &&
  units
    .getByTile(unit.tile())
    .some(
      (other) =>
        other !== unit &&
        !other.destroyed() &&
        other.player() === unit.player() &&
        other.defence().value() > 0
    );

/**
 * Which of `paidFor` goes when the gold runs out, and how many, isn't known. Ours is one a turn: one that fights and
 *  doesn't hold a tile by itself, or else any that fights, or else whoever is left, and of those the one that cost the
 *  least to make, the worse defender first. Workers cost less than nearly anybody, and nobody could pay for more without them.
 */
const leastUseful = (paidFor: Unit[], game: Pick<Game, 'units'>): Unit => {
  const use = (unit: Unit): number =>
    isSpare(unit, game) ? 0 : fights(unit) ? 1 : 2;

  return [...paidFor].sort(
    (a, b) =>
      use(a) - use(b) ||
      (unitEntry(a)?.cost ?? 0) - (unitEntry(b)?.cost ?? 0) ||
      (unitEntry(a)?.defence ?? 0) - (unitEntry(b)?.defence ?? 0)
  )[0];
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
      const lost = leastUseful(upkeep.paidFor, game),
        building =
          isHuman(player, game.clients) ||
          (game.turn.value() % 2 === 0 && !isSpare(lost, game))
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
