import { ShipGame, shipFor } from '../../lib/ship';
import { ApolloProgramme } from '../../../wonder/SmallWonders';
import { BuildableInstance } from '@civ-clone/core-city-build/Buildable';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Part from '@civ-clone/core-spaceship/Part';

export const getRules = (
  game: Pick<Game, 'cities' | 'cityBuilds'> & ShipGame
): BuildingComplete[] => [
  new BuildingComplete(
    'civ3-spaceship:city/building-complete/programme',
    new Criterion(
      (cityBuild: CityBuild, built: BuildableInstance): boolean =>
        built instanceof ApolloProgramme
    ),
    new Effect((cityBuild: CityBuild): void => {
      shipFor(cityBuild.city().player(), game);
    })
  ),

  // The player's other cities stop building what the ship now has.
  new BuildingComplete(
    'civ3-spaceship:city/building-complete/part',
    new Criterion(
      (cityBuild: CityBuild, built: BuildableInstance): boolean =>
        built instanceof Part
    ),
    new Effect((cityBuild: CityBuild, built: BuildableInstance): void => {
      const player = cityBuild.city().player(),
        spaceship = shipFor(player, game);

      if (spaceship.launched() !== false) {
        return;
      }

      spaceship.add(built as Part);

      game.cities
        .getByPlayer(player)
        .map((city) => game.cityBuilds.getByCity(city))
        .filter(
          (other) =>
            other !== cityBuild &&
            (other.building()?.item() as unknown) === built.constructor
        )
        .forEach((other) => other.revalidate());
    })
  ),
];

export default getRules;
