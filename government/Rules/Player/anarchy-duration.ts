import AnarchyDuration from '../AnarchyDuration';
import { Anarchy } from '../../Governments';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import isHuman from '../../../difficulty/isHuman';
import { levelNumbers } from '../../../difficulty/level';
import { hasCivilizationTrait } from '../../../civilization/lib/hasCivilizationTrait';
import { optimalCitiesFor } from '../../../city/lib/corruption';

/** The turns of Anarchy every revolution brings, and all of them for a Religious civilization. */
export const LEAST_TURNS = 2;

/** The most turns chance adds to them, from 1, and the most that having many cities does. */
export const CHANCE_TURNS = 4,
  CITY_TURNS = 3;

/** The turns that `cities` cities add, where `optimal` are as many as a civilization of this world keeps in order. */
export const cityTurns = (cities: number, optimal: number): number =>
  Math.min(CITY_TURNS, Math.floor((CITY_TURNS * cities) / optimal));

/** How long the Anarchy after a revolution lasts, whatever brought it about: no longer than its level lets a computer player's. */
export const getRules = (game: Game): AnarchyDuration[] => [
  new AnarchyDuration(
    'civ3-government:player/anarchy-duration',
    new Effect((player: Player): number => {
      const { longestAnarchy } = levelNumbers(game.difficulty),
        longest =
          longestAnarchy === 0 || isHuman(player, game.clients)
            ? Infinity
            : longestAnarchy;

      if (hasCivilizationTrait(player, 'religious')) {
        return Math.min(longest, LEAST_TURNS);
      }

      const own = game.cities
        .getByPlayer(player)
        .filter((city) => !city.destroyed());

      return Math.min(
        longest,
        LEAST_TURNS +
          1 +
          Math.floor(game.rng() * CHANCE_TURNS) +
          cityTurns(own.length, optimalCitiesFor(player, game))
      );
    }),
    new Description({
      type: 'anarchy_follows',
      subject: Anarchy,
      cause: 'chosen',
      min: LEAST_TURNS,
      max: LEAST_TURNS + CHANCE_TURNS + CITY_TURNS,
    })
  ),
];

export default getRules;
