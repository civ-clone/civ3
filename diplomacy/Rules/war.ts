import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { LONG_WAR, tooSoonToTalk, turnsAtWar } from '../lib/war';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import MayOpenTalks from '@civ-clone/base-diplomacy/Rules/MayOpenTalks';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Vendetta from '@civ-clone/library-diplomacy/Declarations/Vendetta';
import { activeDeclarations, makePeace } from '../lib/declareWar';
import { alliancesAgainst } from '@civ-clone/base-deal-term-alliance-against/allies';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '../../difficulty/isHuman';
import { isHelpingAgainst } from '../lib/protection';
import wouldGoToWar from '../lib/wouldGoToWar';

/** When a war is too fresh to talk about, and when two computer players have had enough of one. */
export const getRules = (
  game: Game,
  dependencies: Dependencies
): (MayNegotiate | MayOpenTalks | TurnStart)[] => {
  const isComputer = (player: Player): boolean =>
      !isBarbarian(player) && !isHuman(player, game.clients),
    tooSoon = (player: Player, other: Player): boolean =>
      tooSoonToTalk(dependencies, player, other),
    // By an alliance against `other`, or a pact with whoever they attacked.
    isBound = (player: Player, other: Player): boolean =>
      alliancesAgainst(game, player, other).length > 0 ||
      isHelpingAgainst(game, player, other),
    hadEnough = (player: Player, other: Player): boolean =>
      (turnsAtWar(dependencies, player, other) ?? 0) >= LONG_WAR &&
      !isBound(player, other) &&
      !isBound(other, player) &&
      !wouldGoToWar(dependencies, player, other) &&
      !wouldGoToWar(dependencies, other, player);

  return [
    new MayNegotiate(
      'civ3-diplomacy:player/may-negotiate/war-is-fresh',
      new Criterion(tooSoon),
      new Effect((): boolean => false)
    ),
    new MayOpenTalks(
      'civ3-diplomacy:player/may-open-talks/war-is-fresh',
      new Criterion(tooSoon),
      new Effect((): boolean => false)
    ),
    // They needn't meet for it, as those that fight overseas may never again.
    new TurnStart(
      'civ3-diplomacy:player/turn-start/ends-long-wars',
      new Criterion(isComputer),
      new Effect((player: Player): void =>
        game.players
          .entries()
          .filter(
            (other) =>
              other !== player &&
              isComputer(other) &&
              // Not somebody who is out of the game.
              game.cities.getByPlayer(other).length > 0 &&
              hadEnough(player, other)
          )
          .forEach((other) => {
            // What either held against the other for how it began is over with it, or they'd never talk again.
            activeDeclarations(dependencies, Vendetta, player, other).forEach(
              (grudge) => grudge.expire(null)
            );
            makePeace(dependencies, player, other);
          })
      )
    ),
  ];
};

export default getRules;
