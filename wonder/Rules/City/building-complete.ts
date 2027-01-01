import { BuildableInstance } from '@civ-clone/core-city-build/Buildable';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import BuildingEntry from '../../../city-improvement/BuildingEntry';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import learnFree, { FreeAdvanceGame } from '../../../science/lib/freeAdvance';

/** The advances each of the Wonders in `table` brings its builder at once. */
export const getRules = (
  table: BuildingEntry[],
  game: FreeAdvanceGame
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
              game,
              game.playerResearch.getByPlayer(cityBuild.city().player()),
              freeAdvances
            )
          )
        )
    );

export default getRules;
