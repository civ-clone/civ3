import Changed from '@civ-clone/core-government/Rules/Changed';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Government from '@civ-clone/core-government/Government';
import Player from '@civ-clone/core-player/Player';
import { governmentEntry } from '../../governmentTable';
import { sizeClass } from '../../../city/lib/size';

/** How many people a town, a city and a metropolis each lose. */
export const RESETTLED = [1, 2, 3];

/** As Fascism begins, each city loses people, but never its last. */
export const getRules = (
  game: Pick<Game, 'cities' | 'cityGrowth' | 'engine'>
): Changed[] => [
  new Changed(
    'civ3-government:player/government-changed/resettled',
    new Criterion(
      (
        player: Player,
        government: Government,
        previous: Government | null
      ): boolean =>
        previous !== null &&
        previous.constructor !== government.constructor &&
        governmentEntry(government).resettles === true
    ),
    new Effect((player: Player, government: Government): void => {
      game.cities
        .getByPlayer(player)
        .filter((city: City): boolean => !city.destroyed())
        .forEach((city: City): void => {
          const growth = game.cityGrowth.getByCity(city),
            lost = Math.min(
              growth.size() - 1,
              RESETTLED[sizeClass(growth.size())]
            );

          Array.from({ length: Math.max(0, lost) }).forEach(() =>
            growth.shrink(government)
          );
        });

      game.engine.emit('player:resettled', player);
    })
  ),
];

export default getRules;
