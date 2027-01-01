import { isBuying } from '@civ-clone/base-treasury/lib/buy';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { forgetHanded } from '../../lib/handed';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';

export const getRules = (game: Game): TurnStart[] => [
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
