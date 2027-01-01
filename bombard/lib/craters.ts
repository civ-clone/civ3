import { Crater } from '../../world/Crater';
import { Game } from '@civ-clone/core-game';
import { Pollution } from '../../world/TileImprovements';
import { Target } from './targets';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../../unit/unitTable';

/** How often one is left, where it can be. The rules say only that it may be. */
export const CRATER_CHANCE = 0.5;

/**
 * Leaves a crater where `unit`'s shots have just done for the last unit or improvement on `tile`, as the heavier guns
 *  may: never in a city or at sea, nor where the land is spoilt already.
 */
export const leaveCrater = (
  unit: Unit,
  tile: Tile,
  struck: Target[],
  game: Pick<Game, 'cities' | 'rng' | 'rules' | 'tileImprovements' | 'units'>
): void => {
  if (
    !unitEntry(unit)?.bombard?.craters ||
    !tile.isLand() ||
    game.cities.getByTile(tile) !== null
  ) {
    return;
  }

  const improvements = game.tileImprovements.getByTile(tile),
    units = game.units.getByTile(tile).filter((other) => !other.destroyed()),
    killed = struck.some(
      (target) => target.kind === 'unit' && target.unit.destroyed()
    ),
    wrecked = struck.some((target) => target.kind === 'improvement');

  if (
    improvements.some((improvement) => improvement instanceof Pollution) ||
    !(
      (killed && units.length === 0) ||
      (wrecked && improvements.length === 0)
    ) ||
    game.rng() >= CRATER_CHANCE
  ) {
    return;
  }

  new Crater(tile, game.rules);
};

export default leaveCrater;
