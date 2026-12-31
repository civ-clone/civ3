import { Food, Production, Trade } from '../../../world/Yields';
import { ActiveBuilding, activeBuildings } from '../../lib/buildings';
import BuildingEntry from '../../BuildingEntry';
import City from '@civ-clone/core-city/City';
import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Yield from '@civ-clone/core-yield/Yield';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

const waterYields = { food: Food, shields: Production, commerce: Trade };

/** One more food, shield or commerce for each building that adds it to each tile its city works. */
export const getRules = (
  table: BuildingEntry[],
  game: Pick<Game, 'cityImprovements' | 'landMasses' | 'playerResearch'>
): CityTileYield[] => {
  const affecting = (
    city: City,
    tile: Tile,
    yields: Yield[]
  ): ActiveBuilding[] =>
    activeBuildings(city, game).filter(
      ({ entry }) =>
        (entry.waterYield !== undefined && tile.isWater()) ||
        (entry.commerceOnCommerce && reduceYield(yields, Trade) > 0)
    );

  return [
    new CityTileYield(
      'civ3-city-improvement:city/tile-yield/buildings',
      new Criterion(
        (city: City, tile: Tile, yields: Yield[]): boolean =>
          // Asked of every tile, so the cheap half first.
          tile.isWater() || reduceYield(yields, Trade) > 0
      ),
      new Effect((city: City, tile: Tile, yields: Yield[]): void =>
        affecting(city, tile, yields).forEach(({ entry, source }) => {
          const YieldType =
            entry.waterYield === undefined
              ? Trade
              : waterYields[entry.waterYield];

          yields.push(new YieldType(1, source.constructor.name));
        })
      ),
      new Description(
        ...table
          .filter((entry) => entry.waterYield || entry.commerceOnCommerce)
          .map((entry) => ({
            type: 'tile_yield',
            subject: entry.building,
            yield:
              entry.waterYield === undefined
                ? Trade
                : waterYields[entry.waterYield],
            value: 1,
            on: entry.waterYield === undefined ? 'trade' : 'ocean',
          }))
      )
    ),
  ];
};

export default getRules;
