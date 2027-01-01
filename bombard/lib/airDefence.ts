import Action from '@civ-clone/core-unit/Action';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
import Patrolling from '../Patrolling';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { activeBuildings } from '../../city-improvement/lib/buildings';
import { countedEachTurn } from '@civ-clone/base-unit-orders/countedEachTurn';
import fight from '../../unit/lib/rounds';
import { hitChance } from './targets';
import isEnemy from './enemies';
import stepsBetween from '../../unit/lib/steps';
import { unitEntry } from '../../unit/unitTable';

/** How many units on a tile shoot at an aircraft over it. */
export const FLAK_UNITS = 4;

/** How likely a fighter, or a city's missiles, are to find an aircraft, and one that is hard to see. */
export const FOUND = 1 / 2,
  STEALTH_FOUND = 1 / 20;

/** The fighters that have met an aircraft this turn, which each does once. */
export const interceptions = countedEachTurn('civ3-unit:interceptions');

const isStealthy = (unit: Unit): boolean =>
  unitEntry(unit)?.abilities?.includes('stealthAttack') ?? false;

/**
 * Meets `aircraft` on its way to bomb `tile`: with the fighters near enough on air superiority, then the guns and the
 *  missiles there. Returns whether it gets to drop anything, which one that had to fight for its life doesn't.
 */
export const getsThrough = (
  aircraft: Unit,
  tile: Tile,
  action: Action,
  game: Game
): boolean => {
  const found = isStealthy(aircraft) ? STEALTH_FOUND : FOUND,
    enemies = game.units.filter(
      (unit: Unit): boolean =>
        !unit.destroyed() && isEnemy(aircraft.player(), unit.player(), game)
    ),
    fighter = enemies.find(
      (unit) =>
        unit.busy() instanceof Patrolling &&
        stepsBetween(unit.tile(), tile) <=
          (unitEntry(unit)?.operationalRange ?? 0) / 2 &&
        interceptions.of(unit, game) === 0
    );

  if (fighter !== undefined) {
    interceptions.add(fighter, game);

    if (game.rng() < found) {
      const { attackerWon, attackerDamage, defenderDamage } = fight(
          {
            strength: fighter.attack().value(),
            hitPoints: fighter.hitPoints()[0],
          },
          {
            strength: aircraft.defence().value(),
            hitPoints: aircraft.hitPoints()[0],
          },
          game.rng
        ),
        [winner, loser, damage] = attackerWon
          ? [fighter, aircraft, attackerDamage]
          : [aircraft, fighter, defenderDamage];

      winner.setDamage(winner.damage() + damage);
      game.rules.process(Defeated, loser, winner, action);

      return false;
    }
  }

  const guns = enemies
    .filter(
      (unit) => unit.tile() === tile && (unitEntry(unit)?.airDefence ?? 0) > 0
    )
    .slice(0, FLAK_UNITS);

  for (const gun of guns) {
    if (
      game.rng() <
      hitChance(unitEntry(gun)!.airDefence! / 10, aircraft.defence().value())
    ) {
      game.rules.process(Defeated, aircraft, gun, action);

      return false;
    }
  }

  const city = game.cities.getByTile(tile);

  if (city === null) {
    return true;
  }

  const missiles = activeBuildings(city, game).reduce(
    (most, { entry }) => Math.max(most, entry.airDefence ?? 0),
    0
  );

  if (
    missiles > 0 &&
    game.rng() < found &&
    game.rng() < hitChance(missiles, aircraft.defence().value())
  ) {
    aircraft.destroy(city.player());

    return false;
  }

  return true;
};

export default getsThrough;
