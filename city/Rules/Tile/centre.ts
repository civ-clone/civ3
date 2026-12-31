import { CITY, TOWN } from '../../lib/size';
import { Food, Production, Trade } from '../../Yields';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Created from '@civ-clone/core-city-improvement/Rules/Created';
import Destroyed from '@civ-clone/core-city-improvement/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Grow from '@civ-clone/core-city-growth/Rules/Grow';
import { High } from '@civ-clone/core-rule/Priorities';
import { Palace } from '../../../city-improvement/CityImprovements';
import Player from '@civ-clone/core-player/Player';
import Shrink from '@civ-clone/core-city-growth/Rules/Shrink';
import Tile from '@civ-clone/core-world/Tile';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-world/Rules/YieldModifier';
import { hasCivilizationTrait } from '../../../civilization/lib/hasCivilizationTrait';

/** The least a city's own tile gives, whatever it stands on, and the least commerce the capital's does. */
export const CENTRE_FOOD = 2,
  CENTRE_SHIELDS = 1,
  CENTRE_COMMERCE = 1,
  CAPITAL_COMMERCE = 4;

/** What a city's own tile gives, of what the tile would without it. */
export const centreYields = (
  { food, shields, commerce }: Record<'food' | 'shields' | 'commerce', number>,
  size: number,
  {
    agricultural = false,
    capital = false,
    commercial = false,
    industrious = false,
    seafaringPort = false,
  } = {}
): [number, number, number] => [
  Math.max(food, CENTRE_FOOD) + (agricultural ? 1 : 0),
  Math.max(shields, CENTRE_SHIELDS) +
    (industrious && size > (shields > 0 ? TOWN : CITY) ? 1 : 0),
  Math.max(commerce, capital ? CAPITAL_COMMERCE : CENTRE_COMMERCE) +
    (commercial ? (size > TOWN ? 1 : 0) + (size > CITY ? 1 : 0) : 0) +
    (seafaringPort ? 1 : 0),
];

const totalOf = (yields: Yield[], YieldType: typeof Yield): number =>
  yields
    .filter((tileYield) => tileYield instanceof YieldType)
    .reduce((total, tileYield) => total + tileYield.value(), 0);

type CentreGame = Pick<Game, 'cities' | 'cityGrowth' | 'cityImprovements'>;

const sizeOf = (city: City, { cityGrowth }: CentreGame): number => {
  try {
    return cityGrowth.getByCity(city).size();
  } catch (e) {
    // A city being founded, whose growth isn't registered yet.
    return 1;
  }
};

/** Before what a government takes off or adds, so Despotism's penalty counts what the city's own tile gives too. */
export const getRules = (
  game: CentreGame
): (Created | Destroyed | Grow | Shrink | YieldModifier)[] => {
  const forget = (city: City): void => {
    city.tile().clearYieldCache(null);
    city.tile().clearYieldCache(city.player());
  };

  return [
    new YieldModifier(
      'civ3-city:tile/yield-modifier/centre',
      new High(),
      new Effect((tile: Tile, _: Player | null, yields: Yield[]): void => {
        const city = game.cities.getByTile(tile);

        if (city === null) {
          return;
        }

        const player = city.player(),
          before = {
            food: totalOf(yields, Food),
            shields: totalOf(yields, Production),
            commerce: totalOf(yields, Trade),
          },
          [food, shields, commerce] = centreYields(before, sizeOf(city, game), {
            agricultural: hasCivilizationTrait(player, 'agricultural'),
            capital: game.cityImprovements
              .getByCity(city)
              .some((building: CityImprovement) => building instanceof Palace),
            commercial: hasCivilizationTrait(player, 'commercial'),
            industrious: hasCivilizationTrait(player, 'industrious'),
            seafaringPort:
              tile.isCoast() && hasCivilizationTrait(player, 'seafaring'),
          }),
          add = (YieldType: typeof Yield, amount: number): void => {
            if (amount > 0) {
              yields.push(new YieldType(amount, City.name));
            }
          };

        add(Food, food - before.food);
        add(Production, shields - before.shields);
        add(Trade, commerce - before.commerce);
      })
    ),
    new Grow(
      'civ3-city:city/grow/centre-tile',
      new Effect((cityGrowth: CityGrowth): void => forget(cityGrowth.city()))
    ),
    new Shrink(
      'civ3-city:city/shrink/centre-tile',
      new Effect((cityGrowth: CityGrowth): void => forget(cityGrowth.city()))
    ),
    new Created(
      'civ3-city:city-improvement/created/centre-tile',
      new Effect((building: CityImprovement): void => forget(building.city()))
    ),
    new Destroyed(
      'civ3-city:city-improvement/destroyed/centre-tile',
      new Effect((building: CityImprovement): void => forget(building.city()))
    ),
  ];
};

export default getRules;
