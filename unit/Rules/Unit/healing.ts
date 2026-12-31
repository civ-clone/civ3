import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import {
  activeBuildings,
  allBuildings,
  playerHas,
} from '../../../city-improvement/lib/buildings';
import healingRules from '@civ-clone/base-unit-healing/lib/healingRules';
import { membersOf } from '../../lib/army';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { trains } from '../../../city-improvement/Rules/Unit/created';

const fieldMedicine = allBuildings.filter(
  ({ healsInEnemyLand }) => healsInEnemyLand
);

/**
 * A unit that did nothing the turn before heals a hit point, or two in a city, and all of them in one with Barracks (a
 *  Harbour or an Airport, for ships and aircraft). In another player's land it heals nothing without Battlefield Medicine.
 */
export const getRules = (game: Game): (Moved | TurnStart)[] => {
  const abroad = (unit: Unit): boolean => {
    const holder = holderOf(unit.tile());

    return holder !== null && holder !== unit.player();
  };

  return healingRules(
    {
      cityRegistry: game.cities,
      landMassRegistry: game.landMasses,
      ruleRegistry: game.rules,
      unitImprovementRegistry: game.unitImprovements,
      unitRegistry: game.units,
    },
    {
      prefix: 'civ3-unit',
      hitPointsPerStep: 1,
      restSteps: (unit: Unit): number =>
        abroad(unit) &&
        !fieldMedicine.some(
          (entry) => playerHas(unit.player(), entry, game) !== null
        )
          ? 0
          : // Each member of an army heals.
            Math.max(1, membersOf(unit, game).length),
      inCityMultiplier: 2,
      fullHeal: (unit: Unit, city: City | null): boolean =>
        city !== null &&
        activeBuildings(city, game).some(({ entry }) => trains(entry, unit)),
    }
  ) as (Moved | TurnStart)[];
};

export default getRules;
