import { buildingEntry, playerHas } from '../../lib/buildings';
import BuildingEntry from '../../BuildingEntry';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { CityImprovementMaintenanceGold } from '../../Yields';
import Cost from '@civ-clone/core-city/Rules/Cost';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { maintenanceRules } from '@civ-clone/base-city-improvement-rules/lib/maintenance';
import { wonderTable } from '../../../wonder/wonderTable';

type UpkeepGame = Pick<Game, 'cityImprovements' | 'playerResearch'>;

const paysTradeUpkeep: BuildingEntry[] = wonderTable.filter(
  (entry) => entry.paysTradeUpkeep
);

/** Whether a Wonder of `player`'s pays for `entry`: Smith's, for the buildings that suit the Commercial. */
const isPaidFor = (
  entry: BuildingEntry,
  player: Player,
  game: UpkeepGame
): boolean =>
  (entry.traits ?? []).includes('commercial') &&
  paysTradeUpkeep.some((wonder) => playerHas(player, wonder, game) !== null);

/** What `Building` costs `player` a turn to keep. */
export const upkeep = (
  Building: typeof CityImprovement,
  player: Player,
  game: UpkeepGame
): number => {
  const entry = buildingEntry(Building);

  return entry === null || isPaidFor(entry, player, game)
    ? 0
    : entry.upkeep ?? 0;
};

export const getRules = (table: BuildingEntry[], game: UpkeepGame): Cost[] =>
  maintenanceRules(
    table
      .filter(({ upkeep = 0 }) => upkeep > 0)
      .map(({ building }) => [
        building,
        CityImprovementMaintenanceGold,
        (city: City): number => upkeep(building, city.player(), game),
      ]),
    { cityImprovementRegistry: game.cityImprovements },
    { idPrefix: 'civ3-city-improvement' }
  );

export default getRules;
