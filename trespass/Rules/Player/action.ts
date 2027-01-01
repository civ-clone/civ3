import Action from '@civ-clone/core-player/Rules/Action';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import { TellToLeave } from '../../PlayerActions';
import { canTell } from '../../lib/telling';

/** Everybody a player can tell to get off its land. */
export const getRules = (game: Game): Action[] => [
  new Action(
    'civ3-trespass:player/action/tell-to-leave',
    new Low(),
    new Effect((player: Player): TellToLeave[] =>
      game.players
        .entries()
        .filter((other) => other !== player && canTell(player, other, game))
        .map((other) => new TellToLeave(player, other))
    )
  ),
];

export default getRules;
