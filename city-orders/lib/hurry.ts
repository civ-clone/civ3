import { noteHanded } from './handed';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import { Production } from '../../world/Yields';
import { SmallWonder } from '../../wonder/SmallWonders';
import Unit from '@civ-clone/core-unit/Unit';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { TURNS_A_CITIZEN, cityStrains } from '../CityStrain';
import { civilDisorder } from '../../city-happiness/lib/cityStatus';
import governmentOf from '../../government/lib/governmentOf';
import { isBuying } from '@civ-clone/base-treasury/lib/buy';
import resisting from '../../culture/lib/resisting';

/** How many shields a citizen is worth, and how many times what's missing costs while the box is empty. */
export const SHIELDS_A_CITIZEN = 20;
export const EMPTY_BOX = 2;

export type HurryGame = Pick<
  Game,
  | 'cityBuilds'
  | 'cityGrowth'
  | 'extension'
  | 'pendingEffects'
  | 'playerGovernments'
  | 'strategyNotes'
>;

/** What can be hurried at all: a unit or a building, never a Wonder of either kind or a part of the spaceship. */
export const mayHurry = (cityBuild: CityBuild): boolean =>
  isBuying(cityBuild, Unit) ||
  (isBuying(cityBuild, CityImprovement) &&
    !isBuying(cityBuild, Wonder) &&
    !isBuying(cityBuild, SmallWonder));

/** Whether the people of `city` would take such an order: not in disorder, nor while anybody there resists. */
export const obeys = (
  city: City,
  game: Pick<Game, 'extension' | 'pendingEffects'>
): boolean =>
  civilDisorder(city, game.pendingEffects) === null &&
  resisting(city, game) === 0;

/** How many citizens `shields` are, with nothing in the box yet or with something. */
export const citizensFor = (shields: number, empty: boolean): number =>
  Math.ceil((shields * (empty ? EMPTY_BOX : 1)) / SHIELDS_A_CITIZEN);

/**
 * How many citizens it takes to finish what `city` builds, or `null` where they can't: only some governments spend
 *  them, and never more than half the city.
 */
export const citizensToHurry = (city: City, game: HurryGame): number | null => {
  const cityBuild = game.cityBuilds.getByCity(city);

  if (
    governmentOf(city.player(), game).hurriesWith !== 'citizens' ||
    !mayHurry(cityBuild) ||
    !obeys(city, game)
  ) {
    return null;
  }

  const citizens = citizensFor(
    cityBuild.remaining(),
    cityBuild.progress().value() === 0
  );

  return citizens * 2 <= game.cityGrowth.getByCity(city).size()
    ? citizens
    : null;
};

/** Spends those citizens. The city completes what it builds as it would have, at the start of its next turn. */
export const hurryWithCitizens = (city: City, game: HurryGame): boolean => {
  const citizens = citizensToHurry(city, game);

  if (citizens === null) {
    return false;
  }

  const cityBuild = game.cityBuilds.getByCity(city),
    growth = game.cityGrowth.getByCity(city);

  noteHanded(cityBuild, cityBuild.remaining(), game);
  cityBuild.add(new Production(cityBuild.remaining(), 'HurryWithCitizens'));
  game
    .extension(cityStrains)
    .forCity(city)
    .hurry(citizens * TURNS_A_CITIZEN);

  for (let spent = 0; spent < citizens; spent++) {
    growth.shrink(cityBuild);
  }

  return true;
};

export default hurryWithCitizens;
