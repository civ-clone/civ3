import Action from '@civ-clone/core-player/Rules/Action';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import SendAgent from '../../PlayerActions/SendAgent';
import { canSendAgent } from '../../lib/orders';

/** Everybody a player has somebody to send against. What they can do there, and for how much, is asked for as it's wanted. */
export const getRules = (game: Game): Action[] => [
  new Action(
    'civ3-espionage:player/action/send-agent',
    new Low(),
    new Effect((player: Player): SendAgent[] =>
      game.players
        .entries()
        .filter((rival) => canSendAgent(player, rival, game))
        .map((rival) => new SendAgent(player, rival))
    )
  ),
];

export default getRules;
