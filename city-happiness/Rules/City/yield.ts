import resisting from '../../../culture/lib/resisting';
import BornContent from '@civ-clone/base-city-happiness/Rules/BornContent';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { PopulationUnhappiness } from '../../Yields';
import Yield from '@civ-clone/core-yield/Yield';
import { levelNumbers } from '../../../difficulty/level';

export const getRules = (
  game: Pick<Game, 'cityGrowth' | 'difficulty' | 'extension'>
): (BornContent | CityYield)[] => {
  const { cityGrowth, difficulty } = game;

  // Every citizen past those the level has born content, but for any who resist, whoever the player is, and however many cities they have.
  const bornUnhappy = (city: City): number =>
    Math.max(
      0,
      cityGrowth.getByCity(city).size() -
        resisting(city, game) -
        levelNumbers(difficulty).bornContent
    );

  return [
    new BornContent(
      'civ3-city-happiness:city/born-content',
      new Effect((): number => levelNumbers(difficulty).bornContent)
    ),
    new CityYield(
      'civ3-city-happiness:city/yield/population',
      new Criterion((city: City): boolean => bornUnhappy(city) > 0),
      new Effect(
        (city: City): Yield => new PopulationUnhappiness(bornUnhappy(city))
      )
    ),
  ];
};

export default getRules;
