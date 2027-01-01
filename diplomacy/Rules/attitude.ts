import {
  AttitudeGame,
  forget,
  remember,
  remembers,
  witnesses,
} from '../lib/attitude';
import Agreement from '@civ-clone/core-agreement/Agreement';
import AgreementEnded from '@civ-clone/core-agreement/Rules/AgreementEnded';
import { AgreementEnding } from '@civ-clone/core-agreement/agreeing';
import Accept from '@civ-clone/core-diplomacy/Proposal/Accept';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Declaration from '@civ-clone/core-diplomacy/Declaration';
import Decline from '@civ-clone/core-diplomacy/Proposal/Decline';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import DemandTribute from '@civ-clone/library-diplomacy/Proposals/DemandTribute';
import Dependencies from '../lib/Dependencies';
import Game from '@civ-clone/core-game/Game';
import AllianceAgainstTerm from '@civ-clone/base-deal-term-alliance-against/AllianceAgainstTerm';
import { TermType } from '@civ-clone/core-deal/Term';
import {
  areAlliedAgainst,
  enemyIn,
} from '@civ-clone/base-deal-term-alliance-against/allies';
import MutualProtectionTerm from '@civ-clone/base-deal-term-mutual-protection/MutualProtectionTerm';
import Razed from '../../city-orders/Razed';
import RightOfPassageTerm from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import Effect from '@civ-clone/core-rule/Effect';
import Expired from '@civ-clone/core-diplomacy/Rules/Declaration/Expired';
import Gift from '@civ-clone/library-diplomacy/Proposals/Gift';
import { Gold } from '@civ-clone/library-city/Yields';
import { IProposal } from '@civ-clone/core-diplomacy/Negotiation/Proposal';
import { IResolution } from '@civ-clone/core-diplomacy/Proposal/Resolution';
import Lost from '@civ-clone/core-city/Rules/Lost';
import OfferPeaceWithGift from '@civ-clone/library-diplomacy/Proposals/OfferPeaceWithGift';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import { haveSignedPeace } from '../lib/signedPeace';
import Player from '@civ-clone/core-player/Player';
import Resolved from '@civ-clone/core-diplomacy/Rules/Proposal/Resolved';
import Taken from '../../unit/Rules/Unit/Taken';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { atWar } from '../lib/standing';
import { hidesNationality } from '../../unit/lib/nationality';

// What computer players come to hold for or against each other, and against a person (`lib/attitude`).
export const getRules = (
  game: AttitudeGame & Pick<Game, 'units'>
): (
  | AgreementEnded
  | Defeated
  | Expired
  | Lost
  | Resolved
  | Taken
  | TurnStart
)[] => {
  const atWarWith = (player: Player, other: Player): boolean =>
      atWar(
        { interactionRegistry: game.interactions } as Dependencies,
        player,
        other
      ),
    // Whoever is at war with `victim` thinks the better of `player` for hurting them.
    enemiesOf = (victim: Player, player: Player): Player[] =>
      witnesses(game, player, victim).filter((other) =>
        atWarWith(other, victim)
      ),
    // Everybody `player` going back on `other` is a warning to: not whoever they do it for, by an alliance against them.
    strangersTo = (player: Player, other: Player): Player[] =>
      witnesses(game, player, other).filter(
        (witness) => !areAlliedAgainst(game, player, witness, other)
      ),
    beatenOpenly = new Criterion(
      (loser: Unit, winner: Unit | null): boolean =>
        winner !== null &&
        winner.player() !== loser.player() &&
        !hidesNationality(loser) &&
        !hidesNationality(winner)
    ),
    beaten = new Effect((loser: Unit, winner: Unit): void =>
      enemiesOf(loser.player(), winner.player()).forEach((other) =>
        remember(game, other, winner.player(), 'fought-our-enemy', -1)
      )
    ),
    razed = (loser: Player, by: Player): void => {
      remember(game, loser, by, 'razed-our-city', 12);
      witnesses(game, by, loser).forEach((other) =>
        remember(game, other, by, 'razed-a-city', 1)
      );
      enemiesOf(loser, by).forEach((other) =>
        remember(game, other, by, 'fought-our-enemy', -7)
      );
    };

  return [
    new TurnStart(
      'civ3-diplomacy:player/turn-start/attitude-fades',
      new Effect((player: Player): void => forget(game, player))
    ),

    // The peace two civilizations meet in counts for half what one they signed after a war does.
    new Expired(
      'civ3-diplomacy:declaration/expired/broke-peace',
      new Criterion(
        (declaration: Declaration, by: Player | null = null): boolean =>
          declaration instanceof Peace && by !== null
      ),
      new Effect((declaration: Declaration, by: Player | null): void => {
        const victim = declaration.players().find((player) => player !== by);

        if (by === null || victim === undefined) {
          return;
        }

        const signed = haveSignedPeace(game, by, victim);

        if (remembers(game, victim, by, 'broke-peace')) {
          remember(game, victim, by, 'war-again', 4);
        }

        remember(game, victim, by, 'broke-peace', signed ? 8 : 4);
        // Whoever is fighting the victim is glad of it, and may well have asked for it.
        strangersTo(by, victim)
          .filter((other) => !atWarWith(other, victim))
          .forEach((other) =>
            remember(
              game,
              other,
              by,
              'broke-peace-with-another',
              signed ? 2 : 1
            )
          );
      })
    ),

    // A right of passage broken off, by either side, is worse with an army let in by it. Each one broken counts.
    //  Not one that ends as a payment for it was missed, which isn't the same as going back on it.
    new AgreementEnded(
      'civ3-diplomacy:agreement/ended/broke-passage',
      new Criterion(
        (
          agreement: Agreement,
          { brokenBy, reason }: AgreementEnding
        ): boolean =>
          brokenBy !== null &&
          reason !== 'not-given' &&
          agreement.running().some((term) => term instanceof RightOfPassageTerm)
      ),
      new Effect(
        (agreement: Agreement, { brokenBy }: AgreementEnding): void => {
          const other = agreement
              .players()
              .find((player) => player !== brokenBy)!,
            isInside = game.units
              .getByPlayer(brokenBy!)
              .some((unit) => holderOf(unit.tile()) === other);

          remember(game, other, brokenBy!, 'broke-passage', isInside ? 6 : 4);
          strangersTo(brokenBy!, other).forEach((witness) =>
            remember(
              game,
              witness,
              brokenBy!,
              'broke-passage-with-another',
              isInside ? 2 : 1
            )
          );
        }
      )
    ),

    // An alliance gone back on, and a pact of mutual protection as much. To stop paying for an alliance is to go back on it,
    //  as the war it was signed for goes on. Its enemy, who is glad of it, holds nothing against anybody.
    ...(
      [
        ['broke-alliance', AllianceAgainstTerm],
        ['broke-protection', MutualProtectionTerm],
      ] as [string, TermType][]
    ).map(
      ([cause, Type]) =>
        new AgreementEnded(
          `civ3-diplomacy:agreement/ended/${cause}`,
          new Criterion(
            (
              agreement: Agreement,
              { brokenBy, reason }: AgreementEnding
            ): boolean =>
              brokenBy !== null &&
              (reason !== 'not-given' || Type === AllianceAgainstTerm) &&
              agreement.running().some((term) => term instanceof Type)
          ),
          new Effect(
            (agreement: Agreement, { brokenBy }: AgreementEnding): void => {
              const other = agreement
                .players()
                .find((player) => player !== brokenBy)!;

              remember(game, other, brokenBy!, cause, 12);
              strangersTo(brokenBy!, other)
                .filter((witness) => witness !== enemyIn(agreement))
                .forEach((witness) =>
                  remember(game, witness, brokenBy!, `${cause}-with-another`, 2)
                );
            }
          )
        )
    ),

    new Lost(
      'civ3-diplomacy:city/lost/razed',
      new Criterion(
        (
          city: City,
          player: Player,
          by: Player | null,
          cause: unknown,
          destroyed: boolean
        ): boolean => destroyed && by !== null && by !== player
      ),
      new Effect((city: City, player: Player, by: Player | null): void =>
        razed(player, by!)
      )
    ),
    // One its captor held first, if only until they had been asked.
    new Lost(
      'civ3-diplomacy:city/lost/razed-after',
      new Criterion(
        (
          city: City,
          player: Player,
          by: Player | null,
          cause: unknown
        ): boolean =>
          by === null &&
          cause instanceof Razed &&
          // Nobody is left to mind, where it was their last.
          game.players.includes(cause.loser())
      ),
      new Effect(
        (city: City, player: Player, by: Player | null, cause: unknown): void =>
          razed((cause as Razed).loser(), (cause as Razed).by())
      )
    ),

    new Defeated(
      'civ3-diplomacy:unit/defeated/fought-our-enemy',
      beatenOpenly,
      beaten
    ),
    new Taken(
      'civ3-diplomacy:unit/taken/fought-our-enemy',
      beatenOpenly,
      beaten
    ),

    new Resolved(
      'civ3-diplomacy:proposal/resolved/tribute-remembered',
      new Criterion(
        (resolution: IResolution, proposal: IProposal): boolean =>
          proposal instanceof DemandTribute &&
          (resolution instanceof Accept || resolution instanceof Decline)
      ),
      new Effect(
        async (resolution: IResolution, proposal: IProposal): Promise<void> => {
          const [demanding, asked] = [proposal.by(), resolution.by()];

          remember(game, asked, demanding, 'demanded-tribute', 2);
          remember(
            game,
            demanding,
            asked,
            'tribute',
            resolution instanceof Accept ? -1 : 1
          );
        }
      )
    ),

    new Resolved(
      'civ3-diplomacy:proposal/resolved/gifts-remembered',
      new Criterion(
        (resolution: IResolution, proposal: IProposal): boolean =>
          resolution instanceof Accept &&
          (proposal instanceof OfferPeaceWithGift || proposal instanceof Gift)
      ),
      new Effect(
        async (resolution: IResolution, proposal: IProposal): Promise<void> => {
          const gifts =
              proposal instanceof OfferPeaceWithGift
                ? proposal.gifts()
                : [(proposal as Gift).gift()],
            gold = gifts
              .filter((gift): gift is Gold => gift instanceof Gold)
              .reduce((total, gift) => total + gift.value(), 0);

          remember(
            game,
            resolution.by(),
            proposal.by(),
            'gifts',
            -Math.floor(gold / 10)
          );
        }
      )
    ),
  ];
};

export default getRules;
