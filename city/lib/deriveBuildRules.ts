import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import {
  Requirement,
  Target,
  met,
} from '@civ-clone/core-requirement/Requirement';
import Advance from '@civ-clone/core-science/Advance';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import { Deriver } from '@civ-clone/core-requirement/RequirementRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import networkOf from '../../resources/lib/network';

type Has = (city: City, target: Target, range: Requirement['range']) => boolean;

const extendsType = (Type: Function, target: Target): boolean =>
  Object.prototype.isPrototypeOf.call(Type, target);

/**
 * Whether a city has `target`, whatever sort of thing it is: an advance its player knows; a building it has; or a
 *  resource it is joined to, or, for an entry whose range is the tile, one lying within the tiles it can work.
 */
export const cityHas = (game: Game): Has => {
  const network = networkOf(game);

  return (city, target, range): boolean => {
    if (extendsType(Advance, target)) {
      return game.playerResearch
        .getByPlayer(city.player())
        .completed(target as typeof Advance);
    }

    if (extendsType(TerrainFeature, target)) {
      const Resource = target as typeof TerrainFeature;

      return range === 'tile'
        ? city
            .tiles()
            .entries()
            .some((tile) =>
              game.terrainFeatures
                .getByTerrain(tile.terrain())
                .some((feature) => feature instanceof Resource)
            )
        : network.sources(city, Resource) > 0;
    }

    if (extendsType(CityImprovement, target)) {
      return game.cityImprovements
        .getByCity(city)
        .some(
          (improvement) =>
            improvement instanceof (target as typeof CityImprovement)
        );
    }

    return false;
  };
};

/**
 * What makes the rule each entry is played by, for units, buildings and Wonders alike: a city may build the entry's
 *  subject only while it has what the entry `requires`, and only until it has what the entry is `obsoletedBy`. Any other
 *  relation only describes, so makes none. A barbarian city has no advances to be asked for.
 */
export const deriveBuildRules = (game: Game): Deriver => {
  const has = cityHas(game);

  return (entry: Requirement): Build[] => {
    if (entry.relation !== 'requires' && entry.relation !== 'obsoletedBy') {
      return [];
    }

    const obsolete = entry.relation === 'obsoletedBy';

    return [
      new Build(
        entry.id,
        entry.subject,
        new Criterion((city: City): boolean => !isBarbarian(city.player())),
        new Criterion(
          (city: City, BuildItem: IConstructor): boolean =>
            BuildItem === entry.subject
        ),
        new Effect(
          (city: City): IBuildCriterion =>
            new Criterion(
              (): boolean =>
                met(entry, (target: Target): boolean =>
                  has(city, target, entry.range)
                ) !== obsolete
            )
        )
      ),
    ];
  };
};

export default deriveBuildRules;
