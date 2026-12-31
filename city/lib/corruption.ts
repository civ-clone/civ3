import {
  ActiveBuilding,
  activeBuildings,
  allBuildings,
  playerHas,
} from '../../city-improvement/lib/buildings';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import civ1Distance from '../../world/lib/civ1Distance';
import governmentOf from '../../government/lib/governmentOf';
import { hasCivilizationTrait } from '../../civilization/lib/hasCivilizationTrait';
import isHuman from '../../difficulty/isHuman';
import { levelNumbers, levelOf } from '../../difficulty/level';
import networkOf from '../../resources/lib/network';
import worldSizeOf from '../../world/lib/worldSize';

/** The part of its commerce and of its shields a city loses, from 0 to 1. */
export interface Losses {
  corruption: number;
  waste: number;
}

const NOTHING: Losses = { corruption: 0, waste: 0 },
  EVERYTHING: Losses = { corruption: 1, waste: 1 },
  /** The Palace, and the small Wonders that work as another. */
  centres = allBuildings.filter(({ centre }) => centre),
  [palace] = centres;

/** The share of the world size's optimal number of cities a computer player is given on top, by level. */
const computerShare = [0, 0, 0, 1 / 8, 1 / 4, 1 / 2, 1 / 2, 1 / 2];

/** What every city of a player is measured against. */
interface Empire {
  /** The cities, nearest the capital first; those as near as each other, the older first. */
  ranked: City[];
  capital: City | null;
  centreTiles: Tile[];
  /** The world size's own optimal number of cities, and this player's. */
  base: number;
  optimal: number;
}

const empireOf = (player: Player, game: Game): Empire => {
  const cities = game.cities
      .getByPlayer(player)
      .filter((city) => !city.destroyed()),
    entry = governmentOf(player, game),
    communal = entry.corruption === 'communal',
    capital = playerHas(player, palace, game)?.city() ?? null,
    others = centres
      .slice(1)
      .map((centre) => playerHas(player, centre, game)?.city())
      .filter((city): city is City => city !== undefined),
    base = worldSizeOf(cities[0]?.tile().map() ?? null).optimalCities,
    from = (capital ?? cities[0])?.tile(),
    distance = new Map(
      cities.map((city) => [city, civ1Distance(from, city.tile())])
    ),
    bonus = {
      minimal: Math.floor(base / 8),
      nuisance: Math.floor(base / 8),
      problematic: Math.floor(base / 16),
      communal: 2 * base,
      rampant: 0,
      catastrophic: 0,
    }[entry.corruption],
    level = levelOf(game.difficulty),
    { optimalCities } = levelNumbers(game.difficulty);

  return {
    // The registry has them in the order they were founded, which the sort keeps.
    ranked: [...cities].sort((a, b) => distance.get(a)! - distance.get(b)!),
    capital,
    centreTiles: [...(capital === null ? [] : [capital]), ...others].map(
      (city) => city.tile()
    ),
    base,
    optimal: Math.max(
      1,
      Math.floor(
        (optimalCities *
          (base +
            Math.floor((3 * others.length * base) / (communal ? 1 : 8)) +
            (hasCivilizationTrait(player, 'commercial')
              ? Math.floor(base / 4)
              : 0) +
            bonus +
            (isHuman(player, game.clients)
              ? 0
              : Math.floor(
                  base *
                    computerShare[Math.min(level, computerShare.length - 1)]
                )))) /
          100
      )
    ),
  };
};

const empires = new WeakMap<Game, Map<Player, [string, Empire]>>();

// Every city asks this each time its yields are worked out, so what is the same for them all is kept until something it
//  is worked out from changes.
const knownEmpire = (player: Player, game: Game): Empire => {
  const known = empires.get(game) ?? new Map<Player, [string, Empire]>(),
    state = [
      playerHas(player, palace, game)?.city().id(),
      game.turn.value(),
      game.cities.getByPlayer(player).length,
      game.cities.length,
      game.cityImprovements.length,
      governmentOf(player, game).government.name,
      levelOf(game.difficulty),
    ].join(),
    current = known.get(player);

  if (current?.[0] === state) {
    return current[1];
  }

  const empire = empireOf(player, game);

  known.set(player, [state, empire]);
  empires.set(game, known);

  return empire;
};

/** How many cities `player` can have before corruption grows faster. */
export const optimalCitiesFor = (player: Player, game: Game): number =>
  knownEmpire(player, game).optimal;

/** What a city loses, from the numbers it depends on. Kept apart so it can be checked against worked examples. */
export const lossOf = ({
  distance,
  furthest,
  rank,
  optimal,
  helpers,
  limit,
}: {
  /** How far the city is from its nearest centre, with the government's and the road's factors in it. */
  distance: number;
  /** The most that can count. */
  furthest: number;
  rank: number;
  optimal: number;
  helpers: number;
  limit: number;
}): number => {
  const distancePart =
      (Math.min(distance, furthest) * Math.pow(0.5, helpers)) / furthest,
    rankPart =
      rank < optimal
        ? rank / (2 * optimal)
        : (2 * rank - optimal) / (2 * optimal);

  return Math.min(limit, distancePart + rankPart);
};

/**
 * What `city` loses of its commerce and shields: more the further it is from the Palace (or a small Wonder that works as
 *  one), and the more of the player's cities are nearer the capital than it. Communism shares it equally instead.
 *  A city celebrating wastes fewer shields, but loses as much commerce.
 */
export const lossesOf = (
  city: City,
  celebrating: boolean,
  game: Game
): Losses => {
  const player = city.player(),
    { corruption } = governmentOf(player, game);

  if (corruption === 'catastrophic') {
    return EVERYTHING;
  }

  const { base, capital, centreTiles, optimal, ranked } = knownEmpire(
    player,
    game
  );

  if (city === capital) {
    return NOTHING;
  }

  const active: ActiveBuilding[] = activeBuildings(city, game),
    helpers = active.filter(({ entry }) => entry.lessCorruption).length,
    isCentre = active.some(({ entry }) => entry.centre),
    map = city.tile().map(),
    furthest = Math.sqrt((map.width() * map.height()) / 2),
    communal = corruption === 'communal',
    connected =
      capital !== null && networkOf(game).groupOf(city).cities.has(capital),
    distance =
      (communal
        ? furthest / 4
        : centreTiles.length === 0
        ? furthest
        : Math.min(
            ...centreTiles.map((tile) => civ1Distance(tile, city.tile()))
          )) *
      (corruption === 'rampant' ? 1.5 : corruption === 'minimal' ? 0.75 : 1) *
      (connected ? 1 : 1.25),
    terms = {
      distance,
      furthest,
      rank: communal
        ? Math.floor(ranked.length / 2)
        : Math.max(0, ranked.indexOf(city)),
      optimal: optimal + (helpers * base) / 4,
      helpers,
      limit: Math.max(0, 0.9 - 0.1 * helpers - (isCentre ? 0.7 : 0)),
    },
    lost = lossOf(terms);

  return {
    corruption: lost,
    waste: celebrating
      ? lossOf({
          ...terms,
          distance: Math.min(distance, furthest) / 2,
          optimal: terms.optimal + base / 4,
        })
      : lost,
  };
};

/** How much of `made` is lost, `loss` of it, to the nearest whole one. At least 1 is always kept. */
export const lostOf = (made: number, loss: number): number =>
  loss >= 1 ? made : Math.max(0, Math.min(Math.round(made * loss), made - 1));

export default lossesOf;
