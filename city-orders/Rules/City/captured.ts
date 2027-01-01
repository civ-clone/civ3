import { askToRaze, raze, wouldRaze } from '../../lib/raze';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '../../../difficulty/isHuman';
import { isRevolt } from '@civ-clone/base-territory/Revolt';

/** After all else a capture does. */
const LAST = 4000;

/** Whether to keep a city just taken: a person is asked, and a computer player decides. */
export const getRules = (game: Game): Captured[] => [
  new Captured(
    'civ3-city-orders:city/captured/keep-or-raze',
    new Priority(LAST),
    new Criterion(
      (city: City, player: Player, loser: Player, cause: unknown): boolean =>
        !isRevolt(cause) && !isBarbarian(player)
    ),
    new Effect((city: City, player: Player, loser: Player): void => {
      // One destroyed in its capture is no longer there to ask about.
      if (city.destroyed()) {
        return;
      }

      if (isHuman(player, game.clients)) {
        askToRaze(city, player, loser, game).catch(console.error);
      } else if (wouldRaze(city, player, loser, game)) {
        raze(city, game);
      }
    })
  ),
];

export default getRules;
