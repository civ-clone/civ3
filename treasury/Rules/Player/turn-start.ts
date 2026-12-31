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
import { unitEntry } from '../../../unit/unitTable';

/** The name the treasury's reports have what the units cost under. */
export const UNIT_UPKEEP = 'unit-upkeep';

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

      // A computer player gives up a building and a unit in turn; people give up all the buildings they can first.
      const building =
        isHuman(player, game.clients) || game.turn.value() % 2 === 0
          ? dearestBuilding(player, game)
          : null;

      if (building !== null) {
        const city = building.city();

        game.cityImprovements.unregister(building);
        game.engine.emit('city:unsupported-improvement', city, building);

        return;
      }

      // How many units go when the gold runs out isn't known: ours is one a turn, the one that cost the least to make.
      const [lost] = [...upkeep.paidFor].sort(
        (a, b) => (unitEntry(a)?.cost ?? 0) - (unitEntry(b)?.cost ?? 0)
      );

      // Not `unit:unsupported`, which is told by the city that kept it: here the treasury does, whatever its city.
      game.engine.emit('unit:unpaid', lost);
      lost.destroy();
    })
  ),
];

export default getRules;
