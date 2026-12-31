import Action from '@civ-clone/core-player/Rules/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { LaunchSpaceship } from '../../PlayerActions';
import Player from '@civ-clone/core-player/Player';

export const getRules = (game: Pick<Game, 'spaceships'>): Action[] => [
  new Action(
    'civ3-spaceship:player/action/launch',
    new Criterion((player: Player): boolean => {
      const spaceship = game.spaceships.getActiveByPlayer(player);

      return (
        spaceship !== null &&
        spaceship.launched() === false &&
        spaceship.launchable()
      );
    }),
    new Effect((player: Player): LaunchSpaceship[] => [
      new LaunchSpaceship(player, game.spaceships.getActiveByPlayer(player)!),
    ])
  ),
];

export default getRules;
