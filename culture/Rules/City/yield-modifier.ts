import { Production, Trade } from '../../../world/Yields';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import { foreigners } from '../../Foreigners';

export const RESISTANCE = 'civ3-culture:resistance';

/** Those of a city's people who resist don't work: of what it makes, their share is lost, but for its food. */
export const getRules = (
  game: Pick<Game, 'cityGrowth' | 'extension'>
): YieldModifier[] => {
  const share = (city: City): number =>
    game
      .extension(foreigners)
      .getByCity(city)
      .reduce((total, entry) => total + entry.resisting(), 0) /
    Math.max(1, game.cityGrowth.getByCity(city).size());

  return [
    new YieldModifier(
      'civ3-culture:city/yield-modifier/resistance',
      new Criterion((city: City): boolean => share(city) > 0),
      new Effect((city: City, yields: Yield[], base: Yield[]): Yield[] =>
        [Production, Trade].flatMap((YieldType) => {
          const lost = Math.floor(
            base
              .filter((cityYield) => cityYield instanceof YieldType)
              .reduce((total, cityYield) => total + cityYield.value(), 0) *
              share(city)
          );

          return lost > 0 ? [new YieldType(-lost, RESISTANCE)] : [];
        })
      )
    ),
  ];
};

export default getRules;
