import { Airport } from '../../city-improvement/CityImprovements';
import { ArmyUnit, Helicopter } from '../../unit/Units';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../unit/Types';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { activeBuildings } from '../../city-improvement/lib/buildings';
import { countedEachTurn } from '@civ-clone/base-unit-orders/countedEachTurn';
import { unitEntry } from '../../unit/unitTable';

/** How many units each Helicopter has flown out this turn. */
export const lifts = countedEachTurn('civ3-unit:lifts');

/** Whether `city` can send a unit by air, or be sent one. */
export const hasAirport = (city: City, game: Game): boolean =>
  activeBuildings(city, game).some(({ entry }) => entry.building === Airport);

/** How far, in tiles, `unit` itself drops: 0 for one that isn't a paratrooper. */
export const ownRange = (unit: Unit): number =>
  unit instanceof Land ? unitEntry(unit)?.operationalRange ?? 0 : 0;

/** Whether `unit` goes on foot, as only those do that a Helicopter takes. */
export const isOnFoot = (unit: Unit): boolean => {
  const entry = unitEntry(unit);

  return (
    unit instanceof Land &&
    !(unit instanceof ArmyUnit) &&
    entry !== null &&
    entry.movement === 1 &&
    !entry.abilities?.includes('wheeled')
  );
};

/** The Helicopter where `unit` is that could fly it out to a tile `distance` away, or `null`. */
export const helicopterFor = (
  unit: Unit,
  from: Tile,
  distance: number,
  game: Game
): Unit | null =>
  isOnFoot(unit)
    ? game.units.getByTile(from).find((other: Unit): boolean => {
        const entry = unitEntry(other);

        return (
          other instanceof Helicopter &&
          other.player() === unit.player() &&
          !other.destroyed() &&
          // One that has just been flown to its base has no moves left.
          other.moves().value() > 0 &&
          distance <= (entry?.operationalRange ?? 0) &&
          lifts.of(other, game) < (entry?.carries ?? 0)
        );
      }) ?? null
    : null;

/** Whether `unit` can jump by itself from the city it is in to a tile `distance` away. */
export const canJump = (
  unit: Unit,
  from: Tile,
  distance: number,
  game: Game
): boolean => {
  const city = game.cities.getByTile(from);

  return (
    distance <= ownRange(unit) &&
    city !== null &&
    city.player() === unit.player() &&
    hasAirport(city, game)
  );
};
