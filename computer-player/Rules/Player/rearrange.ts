import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Priority from '@civ-clone/core-rule/Priority';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '../../../difficulty/isHuman';
import workTiles from '../../lib/workTiles';

/**
 * The shared computer players find work for a new citizen, and never move one: here, every city places them afresh as its
 *  player's turn starts, for what it needs now and by the tiles found or worked on since.
 */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ3-computer-player:player/turn-start/rearrange',
    // After every city's state is settled for the turn, which is `Low`.
    new Priority(new Low().value() + 1),
    new Criterion(
      (player: Player): boolean =>
        !isBarbarian(player) && !isHuman(player, game.clients)
    ),
    new Effect((player: Player): void =>
      game.cities
        .getByPlayer(player)
        .forEach((city: City): void => workTiles(city, game))
    )
  ),
];

export default getRules;
