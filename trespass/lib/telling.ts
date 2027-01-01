import {
  TrespassGame,
  isArmed,
  toldToLeave,
  trespassersOn,
  trespassersSeen,
} from './trespassers';
import ChoiceMeta from '@civ-clone/core-client/ChoiceMeta';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import ToldToLeave from '../Records/ToldToLeave';
import { declareWar } from '../../diplomacy/lib/declareWar';
import { dependenciesOf } from '../../diplomacy/registerRules';
import isHuman from '../../difficulty/isHuman';
import { SightGame } from '../../bombard/lib/sight';
import { remember } from '../../diplomacy/lib/attitude';
import { WithdrawGame, wayOut, withdraw } from './withdraw';
import wouldGoToWar from '../../diplomacy/lib/wouldGoToWar';

declare global {
  interface ChoiceMetaDataMap {
    // Who orders us off their land, and whether we go to war sooner than leave. `null` is the answer for somebody who
    //  isn't there to give one, and leaves.
    'trespass.leave-or-fight': boolean | null;
  }
}

/** How much worse whoever is told thinks of whoever tells them, which passes. */
const ASKED = 1,
  ORDERED = 4;

/**
 * What `holder` can tell `player` whose units it sees on its land: to please go, and from the next turn on, if they are still
 *  there and could fight, to leave or go to war, unless there is nowhere for them to go. `null` if it can say nothing.
 */
export const canTell = (
  holder: Player,
  player: Player,
  game: TrespassGame & WithdrawGame & SightGame
): 'ask' | 'order' | null => {
  const units = trespassersSeen(holder, player, game);

  if (units.length === 0) {
    return null;
  }

  const told = toldToLeave(holder, player, game);

  if (told === null) {
    return 'ask';
  }

  return !told.isOrder() &&
    told.when() < game.turn.value() &&
    units.some((unit) => isArmed(unit, game) && wayOut(unit, game) !== null)
    ? 'order'
    : null;
};

const forget = (
  told: ToldToLeave | null,
  game: Pick<Game, 'interactions'>
): void => {
  if (told !== null) {
    game.interactions.unregister(told);
  }
};

/** Every unit of `player`'s goes from `holder`'s land, and what they were told is done with. */
const leave = (player: Player, holder: Player, game: Game): void => {
  const gone = withdraw(trespassersOn(holder, player, game), game),
    told = toldToLeave(holder, player, game);

  forget(told, game);

  if (gone.length > 0) {
    game.engine.emit('units:withdrawn', player, holder, gone);
  }
};

const answer = async (
  player: Player,
  holder: Player,
  game: Game
): Promise<void> => {
  const dependencies = dependenciesOf(game),
    told = toldToLeave(holder, player, game),
    // This order, and not one given since.
    stands = (): boolean =>
      told !== null &&
      told.isOrder() &&
      toldToLeave(holder, player, game) === told &&
      trespassersOn(holder, player, game).length > 0;

  if (!stands()) {
    return;
  }

  if (!isHuman(player, game.clients)) {
    if (wouldGoToWar(dependencies, player, holder)) {
      forget(told, game);
      declareWar(dependencies, player, holder);
    } else {
      leave(player, holder, game);
    }

    return;
  }

  const [client] = game.clients.getBy('player', player),
    fights = await client.chooseFromList(
      new ChoiceMeta<'trespass.leave-or-fight'>(
        [false, true],
        'trespass.leave-or-fight',
        { player: holder }
      )
    );

  // They may have gone, or be at war, before they answered.
  if (!stands()) {
    return;
  }

  if (fights === true) {
    // Answered: it mustn't be put to them again should they soon make peace.
    forget(told, game);
    declareWar(dependencies, player, holder);
  } else {
    leave(player, holder, game);
  }
};

/** The orders being answered, and when each has been. */
const answering = new WeakMap<ToldToLeave, Promise<void>>();

/**
 * What `player` does about an order of `holder`'s: a person is asked, once however often this is called before they answer,
 *  and a computer player leaves unless it would fight.
 */
export const answerOrder = (
  player: Player,
  holder: Player,
  game: Game
): Promise<void> => {
  const told = toldToLeave(holder, player, game),
    already = told === null ? undefined : answering.get(told);

  if (told === null || already !== undefined) {
    return already ?? Promise.resolve();
  }

  const answered = answer(player, holder, game).finally(() =>
    answering.delete(told)
  );

  answering.set(told, answered);

  return answered;
};

/**
 * `player` answers every order to leave there is, one at a time, as a person is asked about each. Settles once they all are,
 *  those already being asked about too, so it can be called again to wait for them, or to ask after a load.
 */
export const answerOrders = (player: Player, game: Game): Promise<void> =>
  game.interactions
    .getByPlayer(player)
    .filter(
      (interaction): interaction is ToldToLeave =>
        interaction instanceof ToldToLeave &&
        interaction.trespasser() === player &&
        interaction.isOrder()
    )
    .reduce(
      (before, told) =>
        before.then(() => answerOrder(player, told.holder(), game)),
      Promise.resolve()
    );

/**
 * `holder` tells `player` to get off its land, as far as it has come to (`canTell`). A computer player answers an order at
 *  once, and a person as their turn starts. Whether anything was said.
 */
export const tellToLeave = (
  holder: Player,
  player: Player,
  game: Game
): boolean => {
  const saying = canTell(holder, player, game);

  if (saying === null) {
    return false;
  }

  const isOrder = saying === 'order',
    told = toldToLeave(holder, player, game);

  if (told === null) {
    game.interactions.register(
      new ToldToLeave(holder, player, isOrder, game.rules, game.turn)
    );
  } else {
    told.setOrder(isOrder);
  }

  remember(game, player, holder, 'told-to-leave', isOrder ? ORDERED : ASKED);

  game.engine.emit(
    'player:told-to-leave',
    player,
    holder,
    isOrder,
    trespassersSeen(holder, player, game)
  );

  if (isOrder && !isHuman(player, game.clients)) {
    void answerOrder(player, holder, game);
  }

  return true;
};
