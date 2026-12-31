import { BuildableInstance } from '@civ-clone/core-city-build/Buildable';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import BuildingEntry from '../../../city-improvement/BuildingEntry';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Low from '@civ-clone/core-rule/Priorities/Low';
import { SmallWonder } from '../../SmallWonders';
import learnFree from '../../../science/lib/freeAdvance';

/** The advances each of the Wonders in `table` brings its builder at once. */
export const getRules = (
  table: BuildingEntry[],
  game: Pick<Game, 'playerResearch'>
): BuildingComplete[] =>
  table
    .filter(({ freeAdvances }) => freeAdvances !== undefined)
    .map(
      ({ building, freeAdvances }) =>
        new BuildingComplete(
          `civ3-wonder:city/building-complete/${building.name}`,
          new Criterion(
            (cityBuild: CityBuild, built: BuildableInstance): boolean =>
              built instanceof building
          ),
          new Effect((cityBuild: CityBuild): void =>
            learnFree(
              game.playerResearch.getByPlayer(cityBuild.city().player()),
              freeAdvances
            )
          )
        )
    );

/** Once a civilization has a small Wonder, no other of its cities goes on building another. */
export const oneEachRules = (
  game: Pick<Game, 'cityBuilds'>
): BuildingComplete[] => [
  new BuildingComplete(
    'civ3-wonder:city/building-complete/one-each',
    // Once it stands, as what its cities can build is asked again.
    new Low(),
    new Criterion(
      (cityBuild: CityBuild, built: BuildableInstance): boolean =>
        built instanceof SmallWonder
    ),
    new Effect((cityBuild: CityBuild, built: BuildableInstance): void =>
      game.cityBuilds
        .filter(
          (other: CityBuild): boolean =>
            other !== cityBuild &&
            other.city().player() === cityBuild.city().player() &&
            other.building()?.item() === built.constructor
        )
        .forEach((other: CityBuild): void => other.revalidate())
    )
  ),
];

export default getRules;
