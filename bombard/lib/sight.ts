import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { outpostSight, outpostsOf } from '../../structures/lib/structures';
import stepsBetween from '../../unit/lib/steps';

/** The tiles `player` sees now: those in sight of its units and Outposts, and those next to its cities. */
export const inSight = (
  player: Player,
  {
    cities,
    tileImprovements,
    units,
  }: Pick<Game, 'cities' | 'tileImprovements' | 'units'>
): Set<Tile> =>
  new Set<Tile>([
    ...units
      .getByPlayer(player)
      .filter((unit: Unit): boolean => !unit.destroyed())
      .flatMap((unit: Unit): Tile[] =>
        unit.tile().getSurroundingArea(unit.visibility().value()).entries()
      ),
    ...outpostsOf(player, { tileImprovements }).flatMap((tile): Tile[] =>
      tile.getSurroundingArea(outpostSight(tile)).entries()
    ),
    ...cities
      .getByPlayer(player)
      .filter((city: City): boolean => !city.destroyed())
      .flatMap((city: City): Tile[] =>
        city.tile().getSurroundingArea(1).entries()
      ),
  ]);

/** Whether `player` sees `tile` now: `inSight`, for one tile. */
export const canSee = (
  player: Player,
  tile: Tile,
  {
    cities,
    tileImprovements,
    units,
  }: Pick<Game, 'cities' | 'tileImprovements' | 'units'>
): boolean =>
  cities
    .getByPlayer(player)
    .some(
      (city) => !city.destroyed() && stepsBetween(city.tile(), tile) <= 1
    ) ||
  units
    .getByPlayer(player)
    .some(
      (unit) =>
        !unit.destroyed() &&
        stepsBetween(unit.tile(), tile) <= unit.visibility().value()
    ) ||
  outpostsOf(player, { tileImprovements }).some(
    (outpost) => stepsBetween(outpost, tile) <= outpostSight(outpost)
  );

export default inSight;
