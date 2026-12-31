import { CityImprovementMaintenanceGold, Gold } from '../../Yields';
import { UnitUpkeepGame, unitGold, unitUpkeep } from '../../lib/unitUpkeep';
import Effect from '@civ-clone/core-rule/Effect';
import Income from '@civ-clone/core-treasury/Rules/Income';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import { UNIT_UPKEEP } from '../Player/turn-start';
import cityIncome from '@civ-clone/base-treasury/lib/income';
import collectsGold from '../../lib/collects';

/** What a turn brings in and costs, as `city/process-yield/gold` and the units' upkeep move it. */
export const getRules = (game: UnitUpkeepGame): Income[] => [
  new Income(
    'civ3-treasury:treasury/income/cities',
    new Effect(
      cityIncome(
        Gold,
        CityImprovementMaintenanceGold,
        game.cities,
        (player: Player): boolean =>
          collectsGold(player, game.playerGovernments)
      )
    )
  ),
  new Income(
    'civ3-treasury:treasury/income/units',
    new Effect((treasury: PlayerTreasury) => {
      const due =
        treasury.yield() === Gold
          ? unitGold(unitUpkeep(treasury.player(), game))
          : 0;

      return due === 0 ? [] : [{ source: UNIT_UPKEEP, value: -due }];
    })
  ),
];

export default getRules;
