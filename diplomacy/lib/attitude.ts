import { atWar, haveMet, leadership } from './standing';
import AttitudeEntry from '../Records/AttitudeEntry';
import Dependencies from './Dependencies';
import { Game } from '@civ-clone/core-game';
import Government from '@civ-clone/core-government/Government';
import Player from '@civ-clone/core-player/Player';
import { civilizationEntry } from '../../civilization/civilizationTable';
import { empireCulture } from '../../culture/lib/standing';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '../../difficulty/isHuman';
import { levelOf } from '../../difficulty/level';

// How a computer player feels about another civilization: everything it knows of them, each counting below 0 for them or
//  above it against. The numbers are what players found by testing (the CivFanatics "AI Attitude Study"), not the game's
//  own. Left out until there's something to count: embassies, rights of passage, pacts, alliances and lasting trades.

export type AttitudeGame = Pick<
  Game,
  | 'cities'
  | 'clients'
  | 'difficulty'
  | 'extension'
  | 'interactions'
  | 'playerGovernments'
  | 'players'
  | 'rules'
  | 'traits'
  | 'turn'
>;

export type AttitudeLevel =
  | 'gracious'
  | 'polite'
  | 'cautious'
  | 'annoyed'
  | 'furious';

/** The levels, the warmest first, with the most each stands for. */
export const attitudeLevels: readonly (readonly [AttitudeLevel, number])[] = [
  ['gracious', -11],
  ['polite', -1],
  ['cautious', 0],
  ['annoyed', 10],
  ['furious', Infinity],
];

/** One thing that counts towards how a player feels. */
export interface AttitudeReason {
  cause: string;
  value: number;
}

interface Remembered {
  /** How much of it is forgotten each turn; it lasts for ever without. */
  fades?: number;
  /** The least it comes to, however often it happens. */
  least?: number;
}

/** What is remembered of what somebody did, by cause. Anything unlisted here just adds up. */
const remembered: Record<string, Remembered> = {
  'fought-our-enemy': { fades: 1, least: -13 },
  gifts: { fades: 1, least: -10 },
};

/** How a leader's readiness to fight counts, the readiest first, by how hard the game is. */
const aggressionAt = (level: number): readonly number[] =>
  level < 2
    ? [2, 1, 0, -1, -1]
    : level < 4
    ? [3, 2, 1, 0, -1]
    : [3, 3, 2, 1, 0];

/** The level computer players are to each other as they'd be to a person at. */
const EVEN_LEVEL = 2;

const dependenciesFor = (game: AttitudeGame): Dependencies =>
  ({
    gameDifficultyRegistry: game.difficulty,
    interactionRegistry: game.interactions,
    playerGovernmentRegistry: game.playerGovernments,
    playerRegistry: game.players,
    traitRegistry: game.traits,
  } as Dependencies);

const entriesOf = (
  game: Pick<Game, 'interactions'>,
  holder: Player,
  toward: Player
): AttitudeEntry[] =>
  game.interactions
    .getByPlayers(holder, toward)
    .filter(
      (interaction): interaction is AttitudeEntry =>
        interaction instanceof AttitudeEntry && interaction.holder() === holder
    );

/** `holder` will remember that `toward` did something, for `value`. Barbarians neither remember nor are remembered. */
export const remember = (
  game: Pick<Game, 'interactions' | 'rules' | 'turn'>,
  holder: Player,
  toward: Player,
  cause: string,
  value: number
): void => {
  if (
    value === 0 ||
    holder === toward ||
    isBarbarian(holder) ||
    isBarbarian(toward)
  ) {
    return;
  }

  const entry = entriesOf(game, holder, toward).find(
      (entry) => entry.cause() === cause
    ),
    total = Math.max(
      (entry?.value() ?? 0) + value,
      remembered[cause]?.least ?? -Infinity
    );

  if (entry) {
    entry.setValue(total);

    return;
  }

  game.interactions.register(
    new AttitudeEntry(holder, toward, cause, total, game.rules, game.turn)
  );
};

/** Whether `holder` remembers `toward` for `cause`. */
export const remembers = (
  game: Pick<Game, 'interactions'>,
  holder: Player,
  toward: Player,
  cause: string
): boolean =>
  entriesOf(game, holder, toward).some((entry) => entry.cause() === cause);

/** A turn goes by, and what fades of what `holder` remembers does. */
export const forget = (
  game: Pick<Game, 'interactions'>,
  holder: Player
): void =>
  game.interactions
    .getByPlayer(holder)
    .filter(
      (interaction): interaction is AttitudeEntry =>
        interaction instanceof AttitudeEntry &&
        interaction.holder() === holder &&
        remembered[interaction.cause()]?.fades !== undefined
    )
    .forEach((entry) => {
      const { fades } = remembered[entry.cause()],
        left = Math.max(0, Math.abs(entry.value()) - fades!);

      if (left === 0) {
        game.interactions.unregister(entry);

        return;
      }

      entry.setValue(Math.sign(entry.value()) * left);
    });

const governmentOf = (
  game: AttitudeGame,
  player: Player
): typeof Government | null =>
  game.playerGovernments
    .entries()
    .find((playerGovernment) => playerGovernment.player() === player)
    ?.current()
    ?.sourceClass<typeof Government>() ?? null;

/** What `holder` holds for and against `toward`, everything that counts. */
export const attitudeReasons = (
  game: AttitudeGame,
  holder: Player,
  toward: Player
): AttitudeReason[] => {
  const dependencies = dependenciesFor(game),
    [ours, theirs] = [holder, toward].map((player) =>
      civilizationEntry(player.civilization()?.sourceClass())
    ),
    [ourGovernment, theirGovernment] = [holder, toward].map((player) =>
      governmentOf(game, player)
    ),
    [ourCulture, theirCulture] = [holder, toward].map((player) =>
      empireCulture(player, game)
    ),
    aggression = aggressionAt(
      isHuman(toward, game.clients) ? levelOf(game.difficulty) : EVEN_LEVEL
    )[2 - leadership(dependencies, holder)],
    enemyInCommon = game.players
      .entries()
      .some(
        (third) =>
          third !== holder &&
          third !== toward &&
          atWar(dependencies, holder, third) &&
          atWar(dependencies, toward, third)
      );

  return [
    { cause: 'aggression', value: aggression },
    {
      cause: 'culture-group',
      value:
        ours && theirs && ours.cultureGroup === theirs.cultureGroup ? -1 : 0,
    },
    {
      cause: 'same-government',
      value:
        ourGovernment !== null && ourGovernment === theirGovernment ? -1 : 0,
    },
    {
      cause: 'favoured-government',
      value:
        ours &&
        ourGovernment === ours.favours &&
        theirGovernment === ours.favours
          ? -5
          : 0,
    },
    {
      cause: 'shunned-government',
      value: ours && theirGovernment === ours.shuns ? 4 : 0,
    },
    { cause: 'culture', value: Math.sign(ourCulture - theirCulture) },
    { cause: 'enemy-in-common', value: enemyInCommon ? -3 : 0 },
    ...entriesOf(game, holder, toward).map((entry) => ({
      cause: entry.cause(),
      value: entry.value(),
    })),
  ].filter(({ value }) => value !== 0);
};

/** How `holder` feels about `toward`: below 0 the warmer, above it the colder. */
export const attitudeOf = (
  game: AttitudeGame,
  holder: Player,
  toward: Player
): number =>
  attitudeReasons(game, holder, toward).reduce(
    (total, { value }) => total + value,
    0
  );

export const attitudeLevel = (attitude: number): AttitudeLevel =>
  attitudeLevels.find(([, most]) => attitude <= most)![0];

/** Everybody else who has met `player`, who hears of what it does. */
export const witnesses = (
  game: Pick<Game, 'interactions' | 'players'>,
  player: Player,
  ...except: Player[]
): Player[] =>
  game.players
    .entries()
    .filter(
      (other) =>
        other !== player &&
        !except.includes(other) &&
        haveMet(
          { interactionRegistry: game.interactions } as Dependencies,
          player,
          other
        )
    );

/** `attacker` used a nuclear weapon: those it hit won't forget it, nor will anybody who hears of it. */
export const rememberStrike = (
  game: Pick<Game, 'interactions' | 'players' | 'rules' | 'turn'>,
  attacker: Player,
  struck: Player[]
): void => {
  const victims = struck.filter((victim) => !isBarbarian(victim));

  if (victims.length === 0) {
    return;
  }

  victims.forEach((victim) =>
    remember(game, victim, attacker, 'nuclear-strike', 32)
  );
  witnesses(game, attacker, ...victims).forEach((other) =>
    remember(game, other, attacker, 'nuclear-strike-on-another', 16)
  );
};
