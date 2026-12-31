import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import landFirstArrival from '@civ-clone/base-spaceship/lib/landFirstArrival';

/** The ship launched this turn arrives, before any other way the game could end. */
export const getRules = (game: Pick<Game, 'players' | 'spaceships'>): End[] => [
  new End(
    'civ3-spaceship:turn/end/arrival',
    new High(),
    new Effect((): void => {
      landFirstArrival(game.players, game.spaceships);
    })
  ),
];

export default getRules;
