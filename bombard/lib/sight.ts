import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { outpostSight, outpostsOf } from '../../structures/lib/structures';
import { RECONNAISSANCE_SIGHT, reconnoitred } from './reconnaissance';
import stepsBetween from '../../unit/lib/steps';
import { tilesInPlans } from '../../espionage/lib/plans';

export type SightGame = Pick<
  Game,
  'cities' | 'strategyNotes' | 'tileImprovements' | 'turn' | 'units'
>;

/** The tiles `player` sees now: those in sight of its units and Outposts, those its aircraft looked at this turn, those of the
 *  units in plans it stole this turn, and those next to its cities. */
export const inSight = (
  player: Player,
  { cities, strategyNotes, tileImprovements, turn, units }: SightGame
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
    ...reconnoitred(player, { strategyNotes, turn }).flatMap((tile): Tile[] =>
      tile.getSurroundingArea(RECONNAISSANCE_SIGHT).entries()
    ),
    ...tilesInPlans(player, { strategyNotes, turn, units }),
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
  { cities, strategyNotes, tileImprovements, turn, units }: SightGame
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
  ) ||
  reconnoitred(player, { strategyNotes, turn }).some(
    (looked) => stepsBetween(looked, tile) <= RECONNAISSANCE_SIGHT
  ) ||
  tilesInPlans(player, { strategyNotes, turn, units }).includes(tile);

export default inSight;
