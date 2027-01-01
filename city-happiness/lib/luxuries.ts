import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import { activeBuildings } from '../../city-improvement/lib/buildings';
import networkOf from '../../resources/lib/network';
import { resourceEntry } from '../../resources/resourceTable';

/** The kinds of luxury `city` is joined to, by the trade network. */
export const luxuriesOf = (city: City, game: Game): (typeof TerrainFeature)[] =>
  (
    [
      ...networkOf(game).groupOf(city).resources.keys(),
    ] as (typeof TerrainFeature)[]
  ).filter((Resource) => resourceEntry(Resource)?.kind === 'luxury');

/** How many happy faces the `nth` kind of luxury makes (from 1): one, or with a Marketplace 1, 1, 2, 2, 3, 3 and so on. */
export const facesOf = (nth: number, hasMarketplace: boolean): number =>
  hasMarketplace ? Math.ceil(nth / 2) : 1;

/** Each kind of luxury `city` has, and the happy faces it makes. */
export const luxuryFaces = (
  city: City,
  game: Game
): [Resource: typeof TerrainFeature, faces: number][] => {
  const luxuries = luxuriesOf(city, game),
    hasMarketplace =
      luxuries.length > 0 &&
      activeBuildings(city, game).some(({ entry }) => entry.luxuryTrade);

  return luxuries.map((Resource, index) => [
    Resource,
    facesOf(index + 1, hasMarketplace),
  ]);
};

export default luxuryFaces;
