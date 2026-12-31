import { CitizenState, calculateCitizenState } from './calculateCitizenState';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';
import { Happiness, Unhappiness } from '../Yields';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import resisting from '../../culture/lib/resisting';

export type MoodsGame = Pick<Game, 'cityGrowth' | 'extension' | 'specialists'>;

/** The mood of each of a city's citizens at work. Those who resist have none that counts, and are left out. */
export const moodsOf = (
  city: City,
  yields: Yield[],
  game: MoodsGame
): CitizenState[] => {
  const cityGrowth = game.cityGrowth.getByCity(city),
    // Unhappiness that finds nobody left to make unhappy is still to be made up for before anybody is happy.
    beyond = reduceYield(yields, Unhappiness) - cityGrowth.size(),
    moods = calculateCitizenState(
      cityGrowth,
      beyond > 0 ? [...yields, new Happiness(-beyond)] : yields,
      game.specialists
    );
  let left = resisting(city, game);

  [CitizenState.Content, CitizenState.Unhappy, CitizenState.Happy].forEach(
    (mood) => {
      while (left > 0 && moods.includes(mood)) {
        moods.splice(moods.lastIndexOf(mood), 1);
        left--;
      }
    }
  );

  return moods;
};

export default moodsOf;
