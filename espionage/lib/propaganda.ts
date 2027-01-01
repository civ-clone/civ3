import { Democracy } from '../../government/Governments';
import {
  civilDisorder,
  leaderCelebration,
} from '../../city-happiness/lib/cityStatus';
import { empireCulture, standingOf } from '../../culture/lib/standing';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { activeBuildings } from '../../city-improvement/lib/buildings';
import { capitalOf, garrisonOf } from '../../culture/lib/flips';
import { foreigners } from '../../culture/Foreigners';
import { appealTo } from '../../government/lib/relations';
import governmentOf from '../../government/lib/governmentOf';
import { hasVeteranSpies } from './agents';

const VETERAN = 10,
  EACH_GUARD = 5,
  RESISTANT_BUILDING = 20,
  CAPITAL = 40,
  OWN_PEOPLE = 20,
  // Ours: that they count is the original's, but not how much.
  DISORDER = 20,
  CELEBRATION = 20,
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
    [ours, theirs] = [player, owner].map(
      (who) => governmentOf(who, game).government
    );

  return (
    (hasVeteranSpies(player, game) ? VETERAN : 0) +
    appealTo(ours, theirs) +
    (civilDisorder(city, game.pendingEffects) !== null
      ? DISORDER
      : leaderCelebration(city, game.pendingEffects) !== null
      ? -CELEBRATION
      : 0) +
    standingOf(empireCulture(player, game), empireCulture(owner, game))
      .propaganda -
    EACH_GUARD * garrisonOf(city, game).length -
    (activeBuildings(city, game).some(({ entry }) => entry.resistsPropaganda)
      ? RESISTANT_BUILDING
      : 0) -
    (capitalOf(owner, game) === city ? CAPITAL : 0)
  );
};

/** How many of `city`'s people `player` wins over, each on their own. */
export const wonOver = (city: City, player: Player, game: Game): number => {
  const size = game.cityGrowth.getByCity(city).size(),
    ownPeople = Math.min(
      size,
      game.extension(foreigners).of(city, player)?.citizens() ?? 0
    ),
    chance = persuasion(city, player, game);

  return Array.from({ length: size }).filter(
    (_, index) =>
      game.rng() * 100 < chance + (index < ownPeople ? OWN_PEOPLE : 0)
  ).length;
};

/** Whether `citizens` are enough of `city`'s people for it to come over. */
export const isEnough = (citizens: number, city: City, game: Game): boolean =>
  citizens >= game.cityGrowth.getByCity(city).size() * ENOUGH;
