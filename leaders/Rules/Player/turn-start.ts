import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { agesOfScience } from '../../AgeOfScience';

/** Each turn an age of science is a turn nearer its end. */
export const getRules = (game: Pick<Game, 'extension'>): TurnStart[] => [
  new TurnStart(
    'civ3-leaders:player/turn-start/age-of-science',
    new Effect((player: Player): void => {
      const ages = game.extension(agesOfScience),
        age = ages.getByPlayer(player);

      age?.pass();

      if (age !== null && age.turnsLeft() <= 0) {
        ages.unregister(age);
      }
    })
  ),
];

export default getRules;
