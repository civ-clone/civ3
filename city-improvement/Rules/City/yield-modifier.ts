import { ActiveBuilding, activeBuildings } from '../../lib/buildings';
import { Gold, Production, Research } from '../../Yields';
import BuildingEntry from '../../BuildingEntry';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

type Percent = 'taxPercent' | 'researchPercent' | 'shieldPercent';

const kinds: [new (value: number, provider: string) => Yield, Percent][] = [
  [Gold, 'taxPercent'],
  [Research, 'researchPercent'],
  [Production, 'shieldPercent'],
];

/** The buildings that add `percent`: of the power plants, only the strongest. */
const adding = (
  active: ActiveBuilding[],
  percent: Percent
): ActiveBuilding[] => {
  const all = active.filter(({ entry }) => (entry[percent] ?? 0) > 0),
    plants = all
      .filter(({ entry }) => entry.powerPlant)
      .sort((a, b) => b.entry[percent]! - a.entry[percent]!);

  return all
    .filter(({ entry }) => !entry.powerPlant)
    .concat(plants.slice(0, 1));
};

/**
 * What a city's buildings add to its taxes, research and shields: each its percentage of what the city made without
 *  any of them, after corruption and waste. What each building is told to add is the total so far, rounded down, less
 *  what those before it added, so three halves of 1 come to 1 rather than nothing.
 */
export const getRules = (
  table: BuildingEntry[],
  game: Pick<Game, 'cityImprovements' | 'landMasses' | 'playerResearch'>
): YieldModifier[] => {
  const active = new WeakMap<Yield[], ActiveBuilding[]>(),
    activeFor = (city: City, base: Yield[]): ActiveBuilding[] => {
      const known = active.get(base) ?? activeBuildings(city, game);

      active.set(base, known);

      return known;
    };

  return kinds.map(
    ([YieldType, percent]) =>
      new YieldModifier(
        `civ3-city-improvement:city/yield-modifier/${YieldType.name}`,
        new Low(),
        new Criterion(
          (city: City, yields: Yield[], base: Yield[]): boolean =>
            adding(activeFor(city, base), percent).length > 0
        ),
        new Effect((city: City, yields: Yield[], base: Yield[]): Yield[] => {
          const made = reduceYield(base, YieldType as typeof Yield);

          let total = 0,
            added = 0;

          return adding(activeFor(city, base), percent).flatMap(
            ({ entry, source }) => {
              total += entry[percent]!;

              const value = Math.floor((made * total) / 100) - added;

              added += value;

              return value === 0
                ? []
                : [new YieldType(value, source.constructor.name)];
            }
          );
        }),
        new Description(
          ...table
            .filter((entry) => (entry[percent] ?? 0) > 0)
            .map((entry) => ({
              type: 'yield_percent',
              subject: entry.building,
              yield: YieldType,
              value: entry[percent]! / 100,
              of: 'base',
              ...(entry.powerPlant
                ? {
                    notWith: table
                      .filter(
                        (other) =>
                          other.powerPlant && other.building !== entry.building
                      )
                      .map(({ building }) => building),
                  }
                : {}),
            }))
        )
      )
  );
};

export default getRules;
