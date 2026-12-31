import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Patrolling from '../../../bombard/Patrolling';
import Player from '@civ-clone/core-player/Player';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import { isAircraft } from '../../../bombard/lib/aircraft';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import isHuman from '../../../difficulty/isHuman';

/** A computer player's aircraft on air superiority, or aboard a carrier, are given orders again each turn. */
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
        const busy = unit.busy();

        if (
          busy instanceof Patrolling ||
          (busy instanceof Stowed && isAircraft(unit))
        ) {
          unit.setBusy();
          unit.setActive();
        }
      });
    })
  ),
];

export default getRules;
