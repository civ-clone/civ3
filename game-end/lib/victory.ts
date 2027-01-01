import Dependencies from '../../diplomacy/lib/Dependencies';
import { atWar } from '../../diplomacy/lib/standing';
import isHuman from '../../difficulty/isHuman';
import { AttitudeGame, attitudeOf } from '../../diplomacy/lib/attitude';
import { Game } from '@civ-clone/core-game';
import LandMassRegistry from '@civ-clone/core-world/LandMassRegistry';
import Player from '@civ-clone/core-player/Player';
import { UnitedNations } from '../../wonder/Wonders';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { cultureOf } from '../../culture/lib/borders';
import currentWorld from '../../world/lib/currentWorld';
import { elections } from '../Elections';
import { empireCulture } from '../../culture/lib/standing';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';
import { landHeld } from '../../score/Rules/Player/score';
import { votes } from '../Vote';
import { worldSizeOf } from '../../world/lib/worldSize';

export type VictoryGame = AttitudeGame &
  Pick<
    Game,
    | 'cities'
    | 'cityGrowth'
    | 'extension'
    | 'interactions'
    | 'landMasses'
    | 'players'
    | 'playerWorlds'
    | 'rules'
    | 'wonders'
  >;

/** How much of the world's land, and of its people, a civilization needs to dominate it. */
export const DOMINATION = 0.66;

/** The culture with which a single city wins. */
export const CITY_CULTURE = 20000;

/** How much of the land, or of the people, has a civilization stand for election. */
export const STANDS_WITH = 0.25;

/** The turns from when one election is called to when another may be, and from when their founder would rather not. */
export const TURNS_BETWEEN_ELECTIONS = 11;
export const TURNS_AFTER_DECLINING = 20;

/**
 * The civilizations still in the game that could win it, and vote. One an add-on keeps out of it (`CountsForConquest`), as
 *  a city state, does neither.
 */
export const contenders = (
  game: Pick<Game, 'players' | 'playerWorlds' | 'rules'>
): Player[] =>
  civilizations(game.players.entries(), game.rules).filter((player) =>
    game.playerWorlds.some((world) => world.player() === player)
  );

const landTotals = new WeakMap<object, number>();

const landIn = (landMasses: LandMassRegistry): number => {
  const world = currentWorld(landMasses);

  if (world === null) {
    return 0;
  }

  if (!landTotals.has(world)) {
    landTotals.set(
      world,
      landMasses
        .entries()
        .flatMap((landMass) => landMass.tiles())
        .filter((tile) => tile.isLand()).length
    );
  }

  return landTotals.get(world)!;
};

const people = (player: Player, game: VictoryGame): number =>
  game.cities
    .getByPlayer(player)
    .reduce((total, city) => total + game.cityGrowth.getByCity(city).size(), 0);

/** The shares of the world's land and of its people that are `player`'s. */
export const sharesOf = (
  player: Player,
  game: VictoryGame
): [land: number, people: number] => {
  const everybody = game.cities
    .filter((city) => !city.destroyed())
    .reduce((total, city) => total + game.cityGrowth.getByCity(city).size(), 0);

  return [
    landHeld(player, game) / Math.max(1, landIn(game.landMasses)),
    people(player, game) / Math.max(1, everybody),
  ];
};

export const dominates = (player: Player, game: VictoryGame): boolean =>
  sharesOf(player, game).every((share) => share >= DOMINATION);

/** Whether a city of `player`'s, or all of them together, has the culture to win. */
export const winsByCulture = (player: Player, game: VictoryGame): boolean =>
  game.cities
    .getByPlayer(player)
    .some((city) => cultureOf(city, game) >= CITY_CULTURE) ||
  empireCulture(player, game) >=
    worldSizeOf(currentWorld(game.landMasses)).cultureToWin;

/**
 * Who stands for election: `host`, who founded the United Nations, and whoever has a quarter of the land or of the people; with
 *  one alone, whoever else has the most people too.
 */
export const candidates = (host: Player, game: VictoryGame): Player[] => {
  const players = contenders(game),
    standing = players.filter(
      (player) =>
        player === host ||
        sharesOf(player, game).some((share) => share >= STANDS_WITH)
    );

  if (standing.length > 1) {
    return standing;
  }

  const [rival] = players
    .filter((player) => !standing.includes(player))
    .sort((a, b) => people(b, game) - people(a, game));

  return rival === undefined ? standing : [...standing, rival];
};

/**
 * Whom `voter` votes for: itself if it stands, or whichever it thinks the best of, if it's at least polite to them and not
 *  at war with them; between two it thinks as well of, whoever has the most culture. Nobody, if there's none such. Nor a
 *  person who isn't standing, whose mind isn't the game's to make up: whoever they've said, or nobody.
 */
export const voteOf = (
  voter: Player,
  standing: Player[],
  game: VictoryGame,
  turn: number | null = null
): Player | null => {
  if (standing.includes(voter)) {
    return voter;
  }

  if (isHuman(voter, game.clients)) {
    const said = game
      .extension(votes)
      .entries()
      .find((vote) => vote.voter() === voter && vote.turn() === turn)
      ?.candidate();

    return standing.find((player) => player === said) ?? null;
  }

  const dependencies = {
    interactionRegistry: game.interactions,
  } as Dependencies;

  return (
    standing
      .filter((player) => !atWar(dependencies, voter, player))
      .map((player): [Player, number, number] => [
        player,
        attitudeOf(game, voter, player),
        empireCulture(player, game),
      ])
      .filter(([, attitude]) => attitude < 0)
      .sort(
        ([, attitude, culture], [, otherAttitude, otherCulture]) =>
          attitude - otherAttitude || otherCulture - culture
      )[0]?.[0] ?? null
  );
};

/** Who `votes` elect: whoever has more than half of all there could be. */
export const electedBy = (votes: (Player | null)[]): Player | null =>
  votes.find(
    (candidate) =>
      candidate !== null &&
      votes.filter((vote) => vote === candidate).length * 2 > votes.length
  ) ?? null;

/** The United Nations, while they stand. */
export const unitedNationsIn = ({
  wonders,
}: Pick<Game, 'wonders'>): Wonder | null =>
  wonders
    .entries()
    .find(
      (wonder) => wonder instanceof UnitedNations && !wonder.city().destroyed()
    ) ?? null;

/** Who stands for election on `turn`: nobody, when none was called for then or the United Nations are lost. */
export const standingOn = (turn: number, game: VictoryGame): Player[] => {
  const [current] = game.extension(elections).entries(),
    wonder = unitedNationsIn(game);

  if (current?.held() !== turn || wonder === null) {
    return [];
  }

  // Their founder can have been put out of the game since it was called.
  const players = contenders(game),
    host = [current.founder(), wonder.city().player()].find((player) =>
      players.includes(player)
    );

  return host === undefined ? [] : candidates(host, game);
};

/** Every vote cast on a turn the United Nations vote, `null` for one for nobody: none at all, when they don't. */
export const votesOn = (turn: number, game: VictoryGame): (Player | null)[] => {
  const standing = standingOn(turn, game);

  return standing.length === 0
    ? []
    : contenders(game).map((voter) => voteOf(voter, standing, game, turn));
};

/** Who the United Nations elect, on a turn they vote: `null` when nobody is, or there's no vote. */
export const elected = (turn: number, game: VictoryGame): Player | null =>
  electedBy(votesOn(turn, game));
