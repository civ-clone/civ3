import { REBASES, isAircraft } from './aircraft';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { carrierFor } from './carrier';
import { unitEntry } from '../../unit/unitTable';

/** Whether `unit` could be based on `to`, one of its player's cities or a ship with room for it, and reach it. */
export const canRebase = (unit: Unit, to: Tile, game: Game): boolean =>
  isAircraft(unit) &&
  unit.moves().value() >= unit.movement().value() &&
  to !== unit.tile() &&
  unit.tile().distanceFrom(to) <=
    REBASES * (unitEntry(unit)?.operationalRange ?? 0) &&
  (game.cities.getByTile(to)?.player() === unit.player() ||
    carrierFor(unit, to, game) !== null);

/** Everywhere `unit` could be based from this turn on. */
export const basesFor = (unit: Unit, game: Game): Tile[] =>
  isAircraft(unit)
    ? [
        ...new Set<Tile>([
          ...game.cities
            .getByPlayer(unit.player())
            .filter((city) => !city.destroyed())
            .map((city) => city.tile()),
          ...game.units
            .getByPlayer(unit.player())
            .filter((other) => !other.destroyed())
            .map((other) => other.tile()),
        ]),
      ].filter((tile) => canRebase(unit, tile, game))
    : [];
