import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import Player from '@civ-clone/core-player/Player';
import { foreigners } from '../../culture/Foreigners';
import { sizeClass } from '../../city/lib/size';

export type NewCapitalGame = Pick<
  Game,
  'cities' | 'cityGrowth' | 'extension' | 'units'
>;

/** What each citizen of its owner's own nationality counts for, where a foreign one counts for 1. */
export const OWN_CITIZEN = 3;

/** How near another of the player's cities is, in tiles along either axis, to count. */
export const NEIGHBOURS_WITHIN = 8;

/**
 * How much of a centre `city` is for its player: 3 for each citizen of its own nationality and 1 for each other, 1 for each
 *  of its military units, and 1, 2 or 3 for each other town, city or metropolis of theirs near by. CivFanatics' "Free
 *  Palace Jump" worked it out from tests of a capital razed or abandoned; one taken is thought to go by the same.
 */
export const centrality = (city: City, game: NewCapitalGame): number => {
  const player = city.player(),
    sizeOf = (other: City): number => game.cityGrowth.getByCity(other).size(),
    foreign = game
      .extension(foreigners)
      .getByCity(city)
      .filter((left) => left.player() !== player)
      .reduce((total, left) => total + left.citizens(), 0),
    own = Math.max(0, sizeOf(city) - foreign),
    near = new Set(city.tile().getSurroundingArea(NEIGHBOURS_WITHIN).entries());

  return (
    own * OWN_CITIZEN +
    Math.min(foreign, sizeOf(city)) +
    game.units
      .getByTile(city.tile())
      .filter(
        (unit) =>
          unit.player() === player &&
          !unit.destroyed() &&
          !unit.hasTrait(NonCombatant)
      ).length +
    game.cities
      .getByPlayer(player)
      .filter(
        (other) =>
          other !== city && !other.destroyed() && near.has(other.tile())
      )
      .reduce((total, other) => total + sizeClass(sizeOf(other)) + 1, 0)
  );
};

/** The city `player`'s Palace goes to once `lost`, their capital, is gone: the one that is most of a centre, and the oldest of any as good. */
export const newCapital = (
  player: Player,
  game: NewCapitalGame,
  lost: City | null = null
): City | null =>
  game.cities
    .getByPlayer(player)

    .filter((city) => city !== lost && !city.destroyed())
    .map((city): [City, number] => [city, centrality(city, game)])
    .reduce<[City, number] | null>(
      (best, next) => (best === null || next[1] > best[1] ? next : best),
      null
    )?.[0] ?? null;
