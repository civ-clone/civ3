import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { isEmbargoed } from '@civ-clone/base-deal-term-embargo/embargoes';
import { Lending } from '@civ-clone/base-deal-term-resource/lendingRules';
import { lentBy } from '@civ-clone/base-deal-term-resource/lending';
import { atWar } from '../../diplomacy/lib/standing';
import networkOf from './network';
import { resourceTable } from '../resourceTable';

/**
 * What civilizations lend each other: a source each of luxuries and strategic resources, their last too, while trade can
 *  go between their capitals, they aren't at war, and neither has agreed to an embargo on the other. What is borrowed can't be
 *  lent on, and nobody is lent what they couldn't make out.
 */
export const lending = (game: Game): Lending => {
  const tradable = resourceTable.filter(({ kind }) => kind !== 'bonus'),
    canMakeOut = (player: Player, resource: unknown): boolean => {
      const revealedBy = tradable.find(
        (entry) => entry.resource === resource
      )?.revealedBy;

      return (
        revealedBy === undefined ||
        game.playerResearch.getByPlayer(player).completed(revealedBy)
      );
    };

  return {
    resources: tradable.map(({ resource }) => resource),
    spare: (from, to, resource) =>
      canMakeOut(to, resource) &&
      !isEmbargoed(game, from, to) &&
      !atWar({ interactionRegistry: game.interactions } as any, from, to) &&
      networkOf(game).areJoined(from, to)
        ? Math.max(
            0,
            networkOf(game).supplied(from, resource) -
              lentBy(game, from, resource)
          )
        : 0,
    // An embargo is on new trade: what is lent already goes on until its turns are up.
    // A road cut, a Harbor lost or an enemy's ship in the way ends it as much as a mine that's gone.
    isCovered: (loan) =>
      networkOf(game).supplied(loan.from(), loan.resource()) >=
        lentBy(game, loan.from(), loan.resource()) &&
      networkOf(game).areJoined(loan.from(), loan.to()),
  };
};

export default lending;
