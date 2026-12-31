import { forgetHanded, handed } from '../../lib/handed';
import { IBuildable } from '@civ-clone/core-city-build/Buildable';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import ProductionChanged from '@civ-clone/core-city-build/Rules/ProductionChanged';
import Wonder from '@civ-clone/core-wonder/Wonder';

/** What people, or a military leader, gave to something else never goes to a Great Wonder, though it does to all others. */
export const getRules = (
  game: Game
): (BuildingComplete | ProductionChanged)[] => [
  new ProductionChanged(
    'civ3-city-orders:city/production-changed/not-to-wonders',
    new Effect(
      (
        cityBuild: CityBuild,
        from: IBuildable | null,
        to: IBuildable,
        progress: number
      ): number =>
        Object.prototype.isPrototypeOf.call(Wonder, to)
          ? Math.max(0, progress - handed(cityBuild, game))
          : progress
    )
  ),

  new BuildingComplete(
    'civ3-city-orders:city/building-complete/forget-handed',
    new Effect((cityBuild: CityBuild): void => forgetHanded(cityBuild, game))
  ),
];

export default getRules;
