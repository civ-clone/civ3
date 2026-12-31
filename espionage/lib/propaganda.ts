import {
  Anarchy,
  Communism,
  Democracy,
  Despotism,
  Fascism,
  Feudalism,
  Monarchy,
  Republic,
} from '../../government/Governments';
import { empireCulture, standingOf } from '../../culture/lib/standing';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { activeBuildings } from '../../city-improvement/lib/buildings';
import { capitalOf, garrisonOf } from '../../culture/lib/flips';
import { foreigners } from '../../culture/Foreigners';
import governmentOf from '../../government/lib/governmentOf';
import { hasVeteranSpies } from './agents';

const governments: unknown[] = [
  Anarchy,
  Despotism,
  Monarchy,
  Communism,
  Republic,
  Democracy,
  Fascism,
  Feudalism,
];

/** How well each government's propaganda goes down with the people of each (the rules file's), in the order above. */
const appeal: readonly (readonly number[])[] = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [15, 0, -10, -15, -20, -30, 0, 0],
  [20, 15, 0, -5, -10, -25, 0, 0],
  [25, 20, 5, 0, -10, -20, 0, 0],
  [30, 25, 10, 8, 0, -5, 0, 0],
  [35, 30, 20, 10, 5, 0, 0, 0],
  [0, 0, -5, -20, -10, -10, 0, 0],
  [20, 15, 0, -10, -10, -20, -25, 0],
];

const VETERAN = 10,
  EACH_GUARD = 5,
  RESISTANT_BUILDING = 20,
  CAPITAL = 40,
  OWN_PEOPLE = 20,
  /** The share of a city's people that has to be won over. */
  ENOUGH = 3 / 4;

/** Whether nobody's propaganda works on `player`'s people. */
export const isImmune = (
  player: Player,
  game: Pick<Game, 'playerGovernments'>
): boolean => (governmentOf(player, game).government as unknown) === Democracy;

/** The chance, in percent, that `player` wins over a citizen of `city`: one of the city's owner's people. */
export const persuasion = (city: City, player: Player, game: Game): number => {
  const owner = city.player(),
    [ours, theirs] = [player, owner].map((who) =>
      governments.indexOf(governmentOf(who, game).government)
    );

  return (
    (hasVeteranSpies(player, game) ? VETERAN : 0) +
    (appeal[ours]?.[theirs] ?? 0) +
    standingOf(empireCulture(player, game), empireCulture(owner, game))
      .propaganda -
    EACH_GUARD * garrisonOf(city, game).length -
    (activeBuildings(city, game).some(({ entry }) => entry.resistsPropaganda)
      ? RESISTANT_BUILDING
      : 0) -
    (capitalOf(owner, game) === city ? CAPITAL : 0)
  );
};

/**
 * Whether `player` wins over enough of `city`'s people for it to come over. In the original, those won over in vain are
 *  unhappy for a while, which isn't done here: nothing says for how long.
 */
export const isWonOver = (city: City, player: Player, game: Game): boolean => {
  const size = game.cityGrowth.getByCity(city).size(),
    ownPeople = Math.min(
      size,
      game.extension(foreigners).of(city, player)?.citizens() ?? 0
    ),
    chance = persuasion(city, player, game);

  return (
    Array.from({ length: size }).filter(
      (_, index) =>
        game.rng() * 100 < chance + (index < ownPeople ? OWN_PEOPLE : 0)
    ).length >=
    size * ENOUGH
  );
};
