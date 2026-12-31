import { CITY } from '../../city/lib/size';
import City from '@civ-clone/core-city/City';
import { EffectDescription } from '@civ-clone/core-rule/Description';
import { Game } from '@civ-clone/core-game';
import { Pollution } from '../../world/TileImprovements';
import { activeBuildings, sumOf } from './buildings';
import { buildingTable } from '../buildingTable';

export type PollutionGame = Pick<
  Game,
  'cityGrowth' | 'cityImprovements' | 'landMasses' | 'playerResearch'
>;

/**
 * A city's pollution, which is also the chance in a hundred, each turn, of one of its tiles being polluted: a point
 *  for each citizen past a city's size, and its buildings' own. A Mass Transit System leaves the first at 1 at most, and a
 *  Recycling Center the second.
 */
export const pollution = (city: City, game: PollutionGame): number => {
  const active = activeBuildings(city, game),
    cleaned = (points: number, kind: 'buildings' | 'population'): number =>
      active.some(({ entry }) => entry.cleans === kind)
        ? Math.min(points, 1)
        : points;

  return (
    cleaned(
      Math.max(0, game.cityGrowth.getByCity(city).size() - CITY),
      'population'
    ) + cleaned(sumOf(active, 'pollution'), 'buildings')
  );
};

export const pollutionDescriptions = (): EffectDescription[] => [
  ...buildingTable
    .filter(({ cleans }) => cleans !== undefined)
    .map(
      ({ building, cleans }): EffectDescription => ({
        type: 'pollution_source_removed',
        subject: building,
        source: cleans === 'buildings' ? 'production' : 'population',
      })
    ),
  { type: 'caused_by', subject: Pollution, source: 'production' },
  { type: 'caused_by', subject: Pollution, source: 'population' },
];

export default pollution;
