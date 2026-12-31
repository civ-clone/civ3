import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { allBuildings, playerHas } from '../../city-improvement/lib/buildings';
import { canSee } from './sight';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { everBuilt } from '../../wonder/lib/wonderHistory';
import isEnemy from './enemies';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import stepsBetween from '../../unit/lib/steps';
import { unitEntry } from '../../unit/unitTable';

const defences = allBuildings.filter(
    ({ missileDefencePercent }) => missileDefencePercent !== undefined
  ),
  allowing = allBuildings.filter(({ nuclearWeapons }) => nuclearWeapons);

/** Whether anybody in the world has ever built what lets everybody make nuclear weapons, even if it is lost since. */
export const nuclearWeaponsAllowed = ({
  cityImprovements,
  wonders,
}: Pick<Game, 'cityImprovements' | 'wonders'>): boolean =>
  allowing.some(({ building }) =>
    everBuilt(building as typeof Wonder, wonders, cityImprovements)
  );

/** How far `unit`'s warhead reaches, in tiles: 0 for a unit without one. */
export const nuclearRange = (unit: Unit): number =>
  unitEntry(unit)?.nuclearRange ?? 0;

/**
 * Whether `unit` may be sent at `tile`: within its reach, at a city its player knows of or units it can see, of somebody
 *  it is at war with.
 */
export const isNuclearTarget = (
  unit: Unit,
  tile: Tile,
  game: Game
): boolean => {
  const player = unit.player();

  if (
    tile === unit.tile() ||
    stepsBetween(unit.tile(), tile) > nuclearRange(unit)
  ) {
    return false;
  }

  const city = game.cities.getByTile(tile);

  if (city !== null) {
    return (
      isEnemy(player, city.player(), game) &&
      game.playerWorlds.getByPlayer(player).includes(tile)
    );
  }

  return (
    game.units
      .getByTile(tile)
      .some(
        (other) =>
          !other.destroyed() &&
          isEnemy(player, other.player(), game) &&
          isSeenBy(other, player, game.rules)
      ) && canSee(player, tile, game)
  );
};

/** Everywhere `unit` may be sent now. */
export const nuclearTargets = (unit: Unit, game: Game): Tile[] =>
  nuclearRange(unit) === 0
    ? []
    : [
        ...new Set<Tile>([
          ...game.cities
            .filter((city: City): boolean => !city.destroyed())
            .map((city: City): Tile => city.tile()),
          ...game.units
            .filter((other: Unit): boolean => !other.destroyed())
            .map((other: Unit): Tile => other.tile()),
        ]),
      ].filter((tile) => isNuclearTarget(unit, tile, game));

/** How likely a missile sent at `tile` is to be stopped, by the defence of whoever holds it. */
export const stoppedChance = (unit: Unit, tile: Tile, game: Game): number => {
  const victim: Player | null =
    game.cities.getByTile(tile)?.player() ?? holderOf(tile);

  return victim === null || victim === unit.player()
    ? 0
    : defences.reduce(
        (most, entry) =>
          playerHas(victim, entry, game) === null
            ? most
            : Math.max(most, entry.missileDefencePercent! / 100),
        0
      );
};

// Whether each missile fired was stopped: a missile is used up, so it is asked of once.
const verdicts = new WeakMap<Unit, boolean>();

/** Whether `unit`, a missile sent at `tile`, is stopped: the same answer for every rule that asks. */
export const isStopped = (unit: Unit, tile: Tile, game: Game): boolean => {
  const known = verdicts.get(unit);

  if (known !== undefined) {
    return known;
  }

  const chance = stoppedChance(unit, tile, game),
    stopped = chance > 0 && game.rng() < chance;

  verdicts.set(unit, stopped);

  return stopped;
};
