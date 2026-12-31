import OwedAdvance, { owedAdvances } from '../OwedAdvance';
import Advance from '@civ-clone/core-science/Advance';
import ChoiceMeta from '@civ-clone/core-client/ChoiceMeta';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { advanceTable } from '../advanceTable';
import isHuman from '../../difficulty/isHuman';

declare global {
  interface ChoiceMetaDataMap {
    'research.free-advance': typeof Advance;
  }
}

export type FreeAdvanceGame = Pick<
  Game,
  'clients' | 'extension' | 'playerResearch' | 'players' | 'rng'
>;

const costs = new Map<typeof Advance, number>(
  advanceTable.map(({ advance, cost }) => [advance, cost])
);

/** Those `research`'s player could begin, what they are learning first and then the dearest. */
const bestFirst = (research: PlayerResearch): (typeof Advance)[] => {
  const current = research.researching();

  return [...research.available()].sort(
    (a, b) =>
      Number(b === current) - Number(a === current) ||
      (costs.get(b) ?? 0) - (costs.get(a) ?? 0)
  );
};

const owedTo = (
  game: Pick<Game, 'extension'>,
  player: Player
): OwedAdvance | null =>
  game
    .extension(owedAdvances)
    .entries()
    .find((owed) => owed.player() === player) ?? null;

// Whom a question is open with, so that they are asked one at a time.
const asking = new WeakSet<OwedAdvance>();

/** Asks a person for each advance they are owed, one after another, and has them learn it. */
export const askForOwed = async (
  game: FreeAdvanceGame,
  player: Player
): Promise<void> => {
  const owed = owedTo(game, player),
    [client] = game.clients.getBy('player', player);

  if (owed === null || client === undefined || asking.has(owed)) {
    return;
  }

  const research = game.playerResearch.getByPlayer(player);

  asking.add(owed);

  try {
    while (owed.count() > 0) {
      const open = bestFirst(research);

      if (open.length === 0) {
        break;
      }

      const chosen = await client.chooseFromList(
        new ChoiceMeta(open, 'research.free-advance')
      );

      // Nothing is learned by a player who is out of the game by the time they answer.
      if (!game.players.includes(player)) {
        break;
      }

      // They may have learned it while they made up their mind: they are asked again.
      if (research.available().includes(chosen)) {
        owed.set(owed.count() - 1);
        research.addAdvance(chosen);
      }
    }

    game.extension(owedAdvances).unregister(owed);
  } finally {
    asking.delete(owed);
  }
};

/**
 * `research`'s player learns `count` advances for nothing: one by chance of those that `among` allows, or their choice.
 *  A computer player takes what it's learning first, and then the dearest it could begin.
 */
export const learnFree = (
  game: FreeAdvanceGame,
  research: PlayerResearch,
  count: number = 1,
  among: ((advance: typeof Advance) => boolean) | null = null
): void => {
  const player = research.player();

  if (among === null && isHuman(player, game.clients)) {
    const owed = owedTo(game, player);

    if (owed === null) {
      game.extension(owedAdvances).register(new OwedAdvance(player, count));
    } else {
      owed.set(owed.count() + count);
    }

    askForOwed(game, player).catch(console.error);

    return;
  }

  for (let given = 0; given < count; given++) {
    const open =
        among === null
          ? bestFirst(research)
          : research.available().filter(among),
      advance = open[among === null ? 0 : Math.floor(game.rng() * open.length)];

    if (advance === undefined) {
      return;
    }

    research.addAdvance(advance);
  }
};

export default learnFree;
