import { alliancesAgainst } from '@civ-clone/base-deal-term-alliance-against/allies';
import AllianceAgainstTerm from '@civ-clone/base-deal-term-alliance-against/AllianceAgainstTerm';
import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Deal from '@civ-clone/core-deal/Deal';
import DealRuns from '@civ-clone/core-deal/Rules/DealRuns';
import Dependencies from '../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Interaction from '@civ-clone/core-diplomacy/Interaction';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import isHuman from '../../difficulty/isHuman';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import Player from '@civ-clone/core-player/Player';
import { atWar } from '../lib/standing';
import Term from '@civ-clone/core-deal/Term';
import TermAvailable from '@civ-clone/core-deal/Rules/TermAvailable';
import { declareWar } from '../lib/declareWar';
import { peaceHolds } from '../lib/war';
import { endAgreement } from '@civ-clone/core-agreement/agreeing';

/**
 * A military alliance against somebody: whichever of the two isn't at war with them yet goes to war as it is signed, and
 *  whoever makes peace with them while it runs has broken it.
 */
export const getRules = (
  game: Game,
  dependencies: Dependencies
): (Created | DealRuns | MayNegotiate | TermAvailable)[] => {
  const leave = (player: Player, enemy: Player): void =>
    alliancesAgainst(game, player, enemy).forEach((agreement) =>
      endAgreement(game, agreement, { brokenBy: player, reason: 'broken-off' })
    );

  return [
    new DealRuns(
      'civ3-diplomacy:deal/runs/alliance-goes-to-war',
      // After the agreement is made, so that each knows what the other's war is for (`lib/attitude`).
      new Low(),
      new Effect((deal: Deal): void => {
        const signed = deal
          .terms()
          .filter(
            (term): term is AllianceAgainstTerm =>
              term instanceof AllianceAgainstTerm
          );

        if (signed.length === 0) {
          return;
        }

        // Told before the wars it brings.
        game.engine.emit(
          'player:allied-against',
          deal.by(),
          deal.other(),
          signed[0].against()
        );

        signed
          .filter((term) => !atWar(dependencies, term.from(), term.against()))
          .forEach((term) =>
            declareWar(dependencies, term.from(), term.against())
          );
      })
    ),
    // A computer player makes no peace of its own that would break one. A person may still talk one of them into it.
    new MayNegotiate(
      'civ3-diplomacy:player/may-negotiate/keeps-its-alliance',
      new Criterion(
        (player: Player, other: Player): boolean =>
          ![player, other].some((one) => isHuman(one, game.clients)) &&
          (alliancesAgainst(game, player, other).length > 0 ||
            alliancesAgainst(game, other, player).length > 0)
      ),
      new Effect((): boolean => false)
    ),
    // Nor does one sign up to a war with somebody it signed a peace with lately.
    new TermAvailable(
      'civ3-diplomacy:term/available/keeps-its-peace',
      new Criterion(
        (term: Term): boolean =>
          term instanceof AllianceAgainstTerm &&
          !isHuman(term.from(), game.clients)
      ),
      new Effect(
        (term: Term): boolean =>
          !peaceHolds(
            dependencies,
            term.from(),
            (term as AllianceAgainstTerm).against()
          )
      )
    ),
    new Created(
      'civ3-diplomacy:interaction/created/leaves-alliance',
      new Criterion(
        (interaction: Interaction): boolean => interaction instanceof Peace
      ),
      new Effect((interaction: Interaction): void => {
        const [player, other] = interaction.players();

        leave(player, other);
        leave(other, player);
      })
    ),
  ];
};

export default getRules;
