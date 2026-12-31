import BuyUpgrade from '@civ-clone/base-unit-action-upgrade/Rules/BuyUpgrade';
import CanUpgradeHere from '@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere';
import City from '@civ-clone/core-city/City';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Elite, Veteran } from '../../UnitImprovements';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import { Action } from '@civ-clone/core-unit/Rules/Action';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeCost from '@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost';
import UpgradeTarget from '@civ-clone/base-unit-upgrade/lib/Rules/UpgradeTarget';
import Upgraded from '@civ-clone/base-unit-upgrade/lib/Rules/Upgraded';
import {
  activeBuildings,
  allBuildings,
  playerHas,
} from '../../../city-improvement/lib/buildings';
import cityCanBuild from '../../lib/cityCanBuild';
import { paidUpgradeRules } from '@civ-clone/base-unit-action-upgrade/lib/paidUpgrades';
import { trains } from '../../../city-improvement/Rules/Unit/created';
import { unitEntry } from '../../unitTable';
import { upgradeFor } from '../../lib/civilizationUnits';

type UnitType = typeof Unit;

/** Gold for each shield the new unit costs more than the old. */
export const UPGRADE_GOLD_PER_SHIELD = 3;

const halvers = allBuildings.filter(({ halvesUpgrades }) => halvesUpgrades);

/** What it costs to make a `From` a `To`, in gold: never less than nothing, and half of it rounded down. */
export const upgradeGold = (
  From: UnitType,
  To: UnitType,
  halved: boolean = false
): number => {
  const gold =
    UPGRADE_GOLD_PER_SHIELD *
    Math.max(0, (unitEntry(To)?.cost ?? 0) - (unitEntry(From)?.cost ?? 0));

  return halved ? Math.floor(gold / 2) : gold;
};

/**
 * Upgrading a unit for gold, in one of its player's cities with a building that trains its kind (Barracks, or a Harbour
 *  or an Airport): to the last unit of its line that the city could build, so with the resources that takes, passing over
 *  any that it couldn't. An elite unit starts again as a veteran, having new weapons to learn.
 */
export const getRules = (
  game: Game
): (
  | Action
  | BuyUpgrade
  | CanUpgradeHere
  | UpgradeCost
  | UpgradeTarget
  | Upgraded
)[] => {
  const canBuild = cityCanBuild(game),
    cityOf = (unit: Unit, tile: Tile = unit.tile()): City | null => {
      const city = game.cities.getByTile(tile);

      return city?.player() === unit.player() ? city : null;
    };

  return [
    new UpgradeTarget(
      'civ3-unit:unit/upgrade-target',
      new Effect((unit: Unit): UnitType | null => {
        const city = cityOf(unit),
          civilization = unit.player().civilization()
            .constructor as typeof Civilization;
        let target: UnitType | null = null;

        if (city === null) {
          return null;
        }

        for (
          let next = upgradeFor(unit.sourceClass<UnitType>(), civilization);
          next !== null;
          next = upgradeFor(next, civilization)
        ) {
          if (canBuild(city, next)) {
            target = next;
          }
        }

        return target;
      })
    ),

    new UpgradeCost(
      'civ3-unit:unit/upgrade-cost',
      new Effect((unit: Unit, Target: UnitType): number =>
        upgradeGold(
          unit.sourceClass<UnitType>(),
          Target,
          halvers.some(
            (entry) => playerHas(unit.player(), entry, game) !== null
          )
        )
      )
    ),

    new CanUpgradeHere(
      'civ3-unit:unit/can-upgrade-here',
      new Effect((unit: Unit, tile: Tile): boolean => {
        const city = cityOf(unit, tile);

        return (
          city !== null &&
          activeBuildings(city, game).some(({ entry }) => trains(entry, unit))
        );
      })
    ),

    ...paidUpgradeRules('civ3-unit', game),

    new Upgraded(
      'civ3-unit:unit/upgraded/elite-to-veteran',
      new Criterion((unit: Unit): boolean =>
        game.unitImprovements
          .getByUnit(unit)
          .some((improvement) => improvement instanceof Elite)
      ),
      new Effect((unit: Unit): void => {
        const improvements = game.unitImprovements.getByUnit(unit);

        game.unitImprovements.unregister(
          ...improvements.filter((improvement) => improvement instanceof Elite)
        );

        if (
          !improvements.some((improvement) => improvement instanceof Veteran)
        ) {
          game.unitImprovements.register(new Veteran(unit));
        }

        // Not killed by having one hit point fewer.
        const [, most] = unit.hitPoints();

        if (unit.damage() >= most) {
          unit.setDamage(most - 1);
        }
      })
    ),
  ];
};

export default getRules;
