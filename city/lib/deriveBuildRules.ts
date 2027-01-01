import {
  Has,
  cityHas as hasOf,
  deriveBuildRules as rulesFrom,
} from '@civ-clone/base-city-lifecycle/lib/deriveBuildRules';
import { Deriver } from '@civ-clone/core-requirement/RequirementRegistry';
import { Game } from '@civ-clone/core-game';
import networkOf from '../../resources/lib/network';

/** `base-city-lifecycle`'s `cityHas`, with the resources a city is joined to by this game's trade network. */
export const cityHas = (game: Game): Has => {
  const network = networkOf(game);

  return hasOf(
    game,
    (city, Resource): boolean => network.sources(city, Resource) > 0
  );
};

/** The rule each thing a unit, building or Wonder requires is played by. */
export const deriveBuildRules = (game: Game): Deriver =>
  rulesFrom(cityHas(game));

export default deriveBuildRules;
