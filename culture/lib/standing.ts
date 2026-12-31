import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';

/** How one civilization's culture stands to another's, best first. */
export interface CultureStanding {
  name: string;
  /** The least of our culture for each of theirs. */
  ratio: number;
  /** The chance, in percent, that each citizen of theirs resists when we take a city of theirs, and goes on resisting. */
  resistance: [first: number, continued: number];
  /** What it adds to the chance, in percent, that our propaganda wins over each of theirs. */
  propaganda: number;
}

export const standings: CultureStanding[] = [
  { name: 'in-awe', ratio: 3, resistance: [40, 30], propaganda: 30 },
  { name: 'admirers', ratio: 2, resistance: [50, 40], propaganda: 25 },
  { name: 'impressed', ratio: 1, resistance: [60, 50], propaganda: 20 },
  { name: 'unimpressed', ratio: 3 / 4, resistance: [70, 60], propaganda: 10 },
  { name: 'dismissive', ratio: 1 / 2, resistance: [80, 70], propaganda: 5 },
  { name: 'disdainful', ratio: 0, resistance: [90, 80], propaganda: 3 },
];

/** How a civilization with `ours` stands to one with `theirs`. One with no culture has the lowest standing. */
export const standingOf = (ours: number, theirs: number): CultureStanding =>
  standings.find(({ ratio }) => ours > 0 && ours >= ratio * theirs) ??
  standings[standings.length - 1];

/** All the culture of `player`'s cities. */
export const empireCulture = (
  player: Player,
  game: Pick<Game, 'cities' | 'extension'>
): number =>
  game.cities
    .getByPlayer(player)
    .filter((city: City) => !city.destroyed())
    .reduce(
      (total: number, city: City): number =>
        total + (game.extension(cultureStores).getByCity(city)?.value() ?? 0),
      0
    );

export default standingOf;
