import { isBuying } from '@civ-clone/base-treasury/lib/buy';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { forgetHanded } from '../../lib/handed';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { cityStrains } from '../../CityStrain';

/** Each turn, those spent and drafted are a turn nearer to being forgotten. */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ3-city-orders:player/turn-start/strain',
    new Effect((player: Player): void => {
      const strains = game.extension(cityStrains);

      strains
        .filter((strain) => strain.city().player() === player)
        .forEach((strain) => {
          strain.pass();

          if (strain.hurried() + strain.drafted() === 0) {
            strains.unregister(strain);
          }
        });
    })
  ),

  // What a city turned to a Wonder with last turn is lost for good, and not to be taken again from what it makes.
  new TurnStart(
    'civ3-city-orders:player/turn-start/forget-handed',
    new Effect((player: Player): void =>
      game.cities
        .getByPlayer(player)
        .filter((city) => !city.destroyed())
        .map((city) => game.cityBuilds.getByCity(city))
        .filter((cityBuild) => isBuying(cityBuild, Wonder))
        .forEach((cityBuild) => forgetHanded(cityBuild, game))
    )
  ),
];

export default getRules;
