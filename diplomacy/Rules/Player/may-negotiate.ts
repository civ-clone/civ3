import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '../../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import Player from '@civ-clone/core-player/Player';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import hasVendetta from '@civ-clone/library-diplomacy/lib/holds';
import isHuman from '../../../difficulty/isHuman';
import { lastMet } from '../../lib/clock';
import { lastNegotiated } from '@civ-clone/library-diplomacy/lib/mayNegotiate';

export const civilizationNumber = (player: Player): number =>
  Array.from(player.civilization().sourceClass().name).reduce(
    (sum, character) => sum + character.charCodeAt(0),
    0
  );

export const getRules = (dependencies: Dependencies): MayNegotiate[] => {
  const humanInvolved = (player: Player, other: Player): boolean =>
    isHuman(player, dependencies.clientRegistry) ||
    isHuman(other, dependencies.clientRegistry);

  return [
    // Barbarians can't be talked to. A rule that answers no, rather than a criterion on
    //  the two below: with no rule applying, `mayNegotiate` falls back to its default spacing and says yes.
    new MayNegotiate(
      'civ3-diplomacy:player/may-negotiate/not-the-barbarians',
      new Criterion(
        (player: Player, other: Player): boolean =>
          isBarbarian(player) || isBarbarian(other)
      ),
      new Effect((): boolean => false)
    ),
    new MayNegotiate(
      'civ3-diplomacy:player/may-negotiate/with-the-human',
      new Criterion(humanInvolved),
      new Effect((player: Player, other: Player): boolean => {
        const clock = lastMet(dependencies, player, other);

        return clock === null || dependencies.turn.value() - clock >= 16;
      })
    ),
    new MayNegotiate(
      'civ3-diplomacy:player/may-negotiate/computer-players',
      new Criterion(
        (player: Player, other: Player): boolean =>
          !humanInvolved(player, other)
      ),
      new Effect((player: Player, other: Player): boolean => {
        if (
          hasVendetta(player, other, dependencies.interactionRegistry) ||
          hasVendetta(other, player, dependencies.interactionRegistry)
        ) {
          return false;
        }

        const last = lastNegotiated(
          player,
          other,
          dependencies.interactionRegistry
        );

        if (last === null) {
          return true;
        }

        const turn = dependencies.turn.value();

        return (
          last !== turn &&
          (civilizationNumber(player) + civilizationNumber(other) + turn) %
            4 ===
            0
        );
      })
    ),
  ];
};

export default getRules;
