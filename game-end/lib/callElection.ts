import Elections, { elections } from '../Elections';
import {
  TURNS_AFTER_DECLINING,
  TURNS_BETWEEN_ELECTIONS,
  VictoryGame,
  contenders,
  unitedNationsIn,
} from './victory';
import ChoiceMeta from '@civ-clone/core-client/ChoiceMeta';
import Player from '@civ-clone/core-player/Player';
import isHuman from '../../difficulty/isHuman';

declare global {
  interface ChoiceMetaDataMap {
    // Not a choice offered, but `null` is the answer for somebody who isn't there to give one.
    'united-nations.hold-election': boolean | null;
  }
}

/**
 * Who is being asked now: not again while they think about it. A game saved with the question open asks afresh, at the
 *  start of their next turn.
 */
const asking = new WeakMap<Elections, Player>();

/** The elections of the United Nations, while they stand: whoever has them first is their founder. */
const electionsIn = (game: VictoryGame): Elections | null => {
  const wonder = unitedNationsIn(game),
    registry = game.extension(elections);

  if (wonder === null) {
    return null;
  }

  const holder = wonder.city().player();
  let [current] = registry.entries();

  if (current === undefined) {
    current = new Elections(holder, game.turn.value());
    registry.register(current);
  } else if (!contenders(game).includes(current.founder())) {
    // Their founder is out of the game, and whoever has the city speaks for them.
    current.passTo(holder);
  }

  return current;
};

/**
 * Asks whoever founded the United Nations, as their turn starts, whether to hold an election, when one is due. It's held on
 *  the next turn, so that everybody else can be asked for their vote as that starts. A computer player always holds it.
 */
export const callElection = async (
  player: Player,
  game: VictoryGame
): Promise<void> => {
  const current = electionsIn(game);

  if (
    current === null ||
    current.founder() !== player ||
    // Whoever can't win holds none: there are none until somebody else has the city.
    !contenders(game).includes(player) ||
    game.turn.value() < current.due()
  ) {
    return;
  }

  const [client] = game.clients.getBy('player', player);
  let hold: boolean | null = true;

  if (client !== undefined && isHuman(player, game.clients)) {
    if (asking.get(current) === player) {
      return;
    }

    asking.set(current, player);

    try {
      hold = await client.chooseFromList(
        new ChoiceMeta<'united-nations.hold-election'>(
          // Not now first, as calling one could have somebody else win.
          [false, true],
          'united-nations.hold-election'
        )
      );
    } finally {
      if (asking.get(current) === player) {
        asking.delete(current);
      }
    }

    // They were lost while their founder thought about it, or are somebody else's to speak for.
    if (
      electionsIn(game) !== current ||
      current.founder() !== player ||
      // Or the computer called one in their place, while they were away.
      game.turn.value() < current.due()
    ) {
      return;
    }
  }

  // Asked again at the start of their next turn.
  if (hold === null) {
    return;
  }

  const turn = game.turn.value();

  if (hold) {
    current.call(turn + 1, turn + TURNS_BETWEEN_ELECTIONS);
  } else {
    current.putOff(turn + TURNS_AFTER_DECLINING);
  }
};

export default callElection;
