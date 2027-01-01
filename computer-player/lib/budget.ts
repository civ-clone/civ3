import { canLeave, isAboard, isGuard } from './garrison';
import { unitGold, unitUpkeep } from '../../treasury/lib/unitUpkeep';
import { ArmyUnit } from '../../unit/Units';
import {
  ITransport,
  isTransport,
} from '@civ-clone/core-unit-transport/Transport';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../unit/Types';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isEnemy from '../../bombard/lib/enemies';
import isOutOfDate from './outOfDate';
import { unitEntry } from '../../unit/unitTable';

/** What a computer player's units may cost it a turn, in gold for each of its citizens: about a fifth of its trade. */
export const FOR_UNITS = 0.2;

/** How many times that it goes to while it has a war on. */
export const AT_WAR = 2;

const atWar = (player: Player, game: Pick<Game, 'interactions' | 'players'>) =>
  game.players
    .entries()
    .some(
      (other) =>
        other !== player && !isBarbarian(other) && isEnemy(player, other, game)
    );

/** How much more `player`'s units cost than it can well afford, in gold a turn: nothing or less where it could keep more. */
export const overBudget = (
  player: Player,
  game: Pick<
    Game,
    | 'cities'
    | 'cityGrowth'
    | 'clients'
    | 'difficulty'
    | 'extension'
    | 'interactions'
    | 'playerGovernments'
    | 'players'
    | 'units'
  >
): number => {
  const cost = unitGold(unitUpkeep(player, game));

  if (cost === 0) {
    return 0;
  }

  const citizens = game.cities
    .getByPlayer(player)
    .reduce((total, city) => total + game.cityGrowth.getByCity(city).size(), 0);

  return cost - citizens * FOR_UNITS * (atWar(player, game) ? AT_WAR : 1);
};

/** Whether `UnitType` is made to fight, on land. */
export const isFighterType = (UnitType: unknown): boolean => {
  const entry = unitEntry(UnitType as typeof Unit);

  return (
    entry !== null &&
    Object.prototype.isPrototypeOf.call(Land, UnitType as object) &&
    entry.attack + entry.defence > 0
  );
};

/** Whether `UnitType` is made to fight or fire, by land, sea or air, and not only to carry others. */
export const isForWar = (UnitType: unknown): boolean =>
  isFighterType(UnitType) ||
  (unitEntry(UnitType as typeof Unit)?.jobs?.some((job) =>
    ['airSuperiority', 'artillery', 'bombing', 'warship'].includes(job)
  ) ??
    false);

/**
 * The units in `player`'s cities it could do without, none of them aboard a ship or a ship with anybody aboard, those there's better than first and then the cheapest: no city is left
 *  short of guards, and while there's a war on whoever attacks better than they defend stays.
 */
export const spareUnits = (player: Player, game: Game): Unit[] => {
  const warring = atWar(player, game),
    worth = (unit: Unit): number => unitEntry(unit)?.cost ?? 0;

  return game.cities
    .getByPlayer(player)
    .flatMap((city: City): Unit[] =>
      game.units
        .getByTile(city.tile())
        .filter(
          (unit) =>
            unit.player() === player &&
            !unit.destroyed() &&
            !isAboard(unit) &&
            !(unit instanceof ArmyUnit) &&
            !unitEntry(unit)?.neverBuilt &&
            isForWar(unit.sourceClass()) &&
            !(
              isTransport(unit) && (unit as unknown as ITransport).hasCargo()
            ) &&
            (isGuard(unit) || !warring) &&
            canLeave(unit, city, game)
        )
    )
    .map((unit): [Unit, boolean] => [unit, isOutOfDate(unit, game)])
    .sort(([a, old], [b, older]) => +older - +old || worth(a) - worth(b))
    .map(([unit]) => unit);
};
