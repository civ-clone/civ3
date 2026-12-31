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

/** How much a city with units to re-arm wants Barracks: as much as a Temple, and the most the shared computer players let
 *  Barracks count for, however many there are. */
export const REARM = 1.5;

/** Whether `city` has a unit its player could make a better one of, had it Barracks, with the gold they can spare. */
export const mayRearm = (city: City, game: Game): boolean => {
  const player = city.player(),
    cities = game.cities.getByPlayer(player),
    gold =
      (goldOf(game.playerTreasuries, player)?.value() ?? 0) -
      RESERVE -
      RESERVE_PER_CITY * cities.length;

  return (
    gold > 0 &&
    // One city at a time, as they all count the same gold.
    !cities.some(
      (other) =>
        other !== city &&
        (game.cityBuilds.getByCity(other).building()?.item() as unknown) ===
          Barracks
    ) &&
    game.units.getByTile(city.tile()).some((unit: Unit): boolean => {
      if (
        unit.player() !== player ||
        !(unit instanceof Land) ||
        // A Wonder does for it what Barracks would.
        canUpgradeHere(unit, unit.tile(), game.rules)
      ) {
        return false;
      }

      const Target = upgradeTargetOf(unit, game.rules),
        cost = Target === null ? null : upgradeCost(unit, Target, game.rules);

      return cost !== null && cost <= gold;
    })
  );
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
      mayRearm(cityBuild.city(), game) ? REARM : 0
    )
  ),
];

export default getRules;
