import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Naval } from '../Types';
import Unit from '@civ-clone/core-unit/Unit';
import { cityHas } from '../../city/lib/deriveBuildRules';
import { unitEntry } from '../unitTable';

/** Whether a city has all that a type of unit needs: its advance, its resources and, for a ship, the coast. */
export const cityCanBuild = (
  game: Game
): ((city: City, UnitType: typeof Unit) => boolean) => {
  const has = cityHas(game);

  return (city, UnitType): boolean => {
    const { advance, resources = [] } = unitEntry(UnitType)!;

    return (
      (advance === undefined || has(city, advance, 'player')) &&
      resources.every((resource) => has(city, resource, 'city')) &&
      (!Object.prototype.isPrototypeOf.call(Naval, UnitType) ||
        city.tile().isCoast())
    );
  };
};

export default cityCanBuild;
