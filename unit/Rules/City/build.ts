import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import { buildableBy, upgradeFor } from '../../lib/civilizationUnits';
import City from '@civ-clone/core-city/City';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import { Naval } from '../../Types';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { cityHas } from '../../../city/lib/deriveBuildRules';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { navalNeedsCoastRule } from '@civ-clone/base-unit-build/lib/buildRules';
import { unitEntry } from '../../unitTable';

const extendsType = (Type: Function, BuildItem: unknown): boolean =>
    Object.prototype.isPrototypeOf.call(Type, BuildItem),
  isUnit = new Criterion((city: City, BuildItem: IConstructor): boolean =>
    extendsType(Unit, BuildItem)
  ),
  notBarbarian = new Criterion(
    (city: City): boolean => !isBarbarian(city.player())
  ),
  civilizationOf = (player: Player): typeof Civilization =>
    player.civilization().constructor as typeof Civilization;

/**
 * Which units a city may build, besides what each needs (`Requirements`): ships only on the coast, its civilization's own
 *  units in place of those they stand in for, and none that it could build the replacement for. That last goes all the
 *  way up: Warriors go once either Swordsmen or what those become can be built, but stay for a city with no iron.
 */
export const getRules = (game: Game): Build[] => {
  const has = cityHas(game),
    canBuild = (city: City, UnitType: typeof Unit): boolean => {
      const { advance, resources = [] } = unitEntry(UnitType)!;

      return (
        (advance === undefined || has(city, advance, 'player')) &&
        resources.every((resource) => has(city, resource, 'city')) &&
        (!extendsType(Naval, UnitType) || city.tile().isCoast())
      );
    };

  return [
    navalNeedsCoastRule('civ3-unit'),

    new Build(
      'civ3-unit:city/build/own-units',
      Unit,
      notBarbarian,
      isUnit,
      new Effect(
        (city: City, BuildItem: IConstructor): IBuildCriterion =>
          new Criterion((): boolean =>
            buildableBy(
              BuildItem as unknown as typeof Unit,
              civilizationOf(city.player())
            )
          )
      )
    ),

    new Build(
      'civ3-unit:city/build/not-replaced',
      Unit,
      notBarbarian,
      isUnit,
      new Effect(
        (city: City, BuildItem: IConstructor): IBuildCriterion =>
          new Criterion((): boolean => {
            const civilization = civilizationOf(city.player());

            for (
              let next = upgradeFor(
                BuildItem as unknown as typeof Unit,
                civilization
              );
              next !== null;
              next = upgradeFor(next, civilization)
            ) {
              if (canBuild(city, next)) {
                return false;
              }
            }

            return true;
          })
      )
    ),
  ];
};

export default getRules;
