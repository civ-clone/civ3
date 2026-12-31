import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Patrolling from '../../../bombard/Patrolling';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import isHuman from '../../../difficulty/isHuman';

/** A computer player's aircraft on air superiority come off it each turn, to be given orders again. */
export const getRules = (
  game: Pick<Game, 'clients' | 'units'>
): TurnStart[] => [
  new TurnStart(
    'civ3-computer-player:player/turn-start/patrols',
    // Once they have their moves back.
    new Low(),
    new Effect((player: Player): void => {
      if (isHuman(player, game.clients)) {
        return;
      }

      game.units.getByPlayer(player).forEach((unit) => {
        if (unit.busy() instanceof Patrolling) {
          unit.setBusy();
          unit.setActive();
        }
      });
    })
  ),
];

export default getRules;
