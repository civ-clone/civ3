import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import cancelSpaceship from '@civ-clone/base-spaceship/lib/cancelSpaceship';

export const getRules = (game: Pick<Game, 'spaceships'>): Defeated[] => [
  new Defeated(
    'civ3-spaceship:player/defeated/ship-lost',
    new Effect((player: Player): void =>
      cancelSpaceship(player, game.spaceships)
    )
  ),
];

export default getRules;
