import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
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
];

export default getRules;
