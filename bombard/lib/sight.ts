import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** The tiles `player` sees now: those in sight of its units, and those next to its cities. */
export const inSight = (
  player: Player,
  { cities, units }: Pick<Game, 'cities' | 'units'>
): Set<Tile> =>
  new Set<Tile>([
    ...units
      .getByPlayer(player)
      .filter((unit: Unit): boolean => !unit.destroyed())
      .flatMap((unit: Unit): Tile[] =>
        unit.tile().getSurroundingArea(unit.visibility().value()).entries()
      ),
    ...cities
      .getByPlayer(player)
      .filter((city: City): boolean => !city.destroyed())
      .flatMap((city: City): Tile[] =>
        city.tile().getSurroundingArea(1).entries()
      ),
  ]);

export default inSight;
