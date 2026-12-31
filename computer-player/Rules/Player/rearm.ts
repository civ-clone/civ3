import { RESERVE, RESERVE_PER_CITY } from './growth';
import { Barracks } from '../../../city-improvement/CityImprovements';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../../unit/Types';
import Unit from '@civ-clone/core-unit/Unit';
import { canUpgradeHere } from '@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere';
import { goldOf } from '@civ-clone/base-unit-action-upgrade/lib/gold';
import isHuman from '../../../difficulty/isHuman';
import { upgradeCost } from '@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost';
import { upgradeTargetOf } from '@civ-clone/base-unit-upgrade/lib/upgradeTargets';

/** How much a city wants Barracks for each unit there to re-arm, and at the most: about as much as a Temple. */
export const REARM = 2;
export const REARM_MOST = 6;

/** How many of the units in `city` its player could make better ones of, had it Barracks, with the gold they can spare. */
export const toRearm = (city: City, game: Game): number => {
  const player = city.player(),
    treasury = goldOf(game.playerTreasuries, player);
  let gold =
    (treasury?.value() ?? 0) -
    RESERVE -
    RESERVE_PER_CITY * game.cities.getByPlayer(player).length;

  return game.units.getByTile(city.tile()).filter((unit: Unit): boolean => {
    if (
      gold <= 0 ||
      unit.player() !== player ||
      !(unit instanceof Land) ||
      // A Wonder does for it what Barracks would.
      canUpgradeHere(unit, unit.tile(), game.rules)
    ) {
      return false;
    }

    const Target = upgradeTargetOf(unit, game.rules),
      cost = Target === null ? null : upgradeCost(unit, Target, game.rules);

    if (cost === null || cost > gold) {
      return false;
    }

    gold -= cost;

    return true;
  }).length;
};

/**
 * A computer player with gold to spare builds Barracks where those who hold a city are out of date, as nobody upgrades a
 *  unit without. A person's city that chooses for itself doesn't: what they do with their gold is up to them.
 */
export const getRules = (game: Game): BuildPriority[] => [
  new BuildPriority(
    'civ3-computer-player:city/build-priority/barracks-to-rearm',
    new Criterion(
      (cityBuild: CityBuild, item: unknown): boolean =>
        item === Barracks && !isHuman(cityBuild.city().player(), game.clients)
    ),
    new Effect((cityBuild: CityBuild): number =>
      Math.min(REARM_MOST, REARM * toRearm(cityBuild.city(), game))
    )
  ),
];

export default getRules;
