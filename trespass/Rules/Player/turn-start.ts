import { answerOrder, tellToLeave } from '../../lib/telling';
import { Game } from '@civ-clone/core-game';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import ToldToLeave from '../../Records/ToldToLeave';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '../../../difficulty/isHuman';
import { trespassersOn } from '../../lib/trespassers';

export const getRules = (game: Game): TurnStart[] => {
  const told = (player: Player): ToldToLeave[] =>
    game.interactions
      .getByPlayer(player)
      .filter(
        (interaction): interaction is ToldToLeave =>
          interaction instanceof ToldToLeave
      );

  return [
    new TurnStart(
      'civ3-trespass:player/turn-start/forget-who-left',
      new Effect((player: Player): void =>
        told(player)
          .filter(
            (record) =>
              record.holder() === player &&
              trespassersOn(player, record.trespasser(), game).length === 0
          )
          .forEach((record) => game.interactions.unregister(record))
      )
    ),
    // After all that a turn starts with, so that those who leave have moved for the turn.
    new TurnStart(
      'civ3-trespass:player/turn-start/answer-orders',
      new Low(),
      // One at a time: a person is asked about each.
      new Effect((player: Player): void => {
        void told(player)
          .filter(
            (record) => record.trespasser() === player && record.isOrder()
          )
          .reduce(
            (before, record) =>
              before.then(() => answerOrder(player, record.holder(), game)),
            Promise.resolve()
          );
      })
    ),
    new TurnStart(
      'civ3-trespass:player/turn-start/tell-to-leave',
      new Low(),
      new Criterion(
        (player: Player): boolean =>
          !isBarbarian(player) && !isHuman(player, game.clients)
      ),
      new Effect((player: Player): void =>
        game.players
          .entries()
          .filter((other) => other !== player)
          .forEach((other) => tellToLeave(player, other, game))
      )
    ),
  ];
};

export default getRules;
