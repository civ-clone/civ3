import {
  Carrack,
  ChasquiScout,
  Conquistador,
  Dromon,
  F15,
  Guerrilla,
  Impi,
  Infantry,
  JavelinThrower,
  Legionary,
  MechanizedInfantry,
  MilitaryLeader,
  Musketeer,
  NuclearSubmarine,
  NumidianMercenary,
  Rifleman,
  Samurai,
  ScientificLeader,
  TowInfantry,
} from '../../unit/Units';
import { Air, Naval } from '../../unit/Types';
import { canHurt, defenceAgainst } from './targets';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import isEnemy from './enemies';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
import { unitEntry } from '../../unit/unitTable';

/** Who an aircraft with a stealth attack can't pick, as the original's rules list them. */
const unpickedFromTheAir: Function[] = [
  Carrack,
  ChasquiScout,
  Conquistador,
  Dromon,
  F15,
  Guerrilla,
  Impi,
  Infantry,
  JavelinThrower,
  Legionary,
  MechanizedInfantry,
  MilitaryLeader,
  Musketeer,
  NuclearSubmarine,
  NumidianMercenary,
  Rifleman,
  Samurai,
  ScientificLeader,
  TowInfantry,
];

/** Whether `by` may pick `target` out of those it's with: a submarine any ship, an aircraft all but those listed. */
const mayPick = (by: Unit, target: Unit, inCity: boolean): boolean =>
  by instanceof Air
    ? !unpickedFromTheAir.includes(target.sourceClass()) &&
      canHurt(by, target, inCity)
    : target instanceof Naval;

/**
 * Whom `unit` can pick out of a stack on `tile` to attack, one of each type: the one that stands up to it least. None
 *  unless it has a stealth attack and sees more than one enemy there, as there is nothing to pick from otherwise.
 */
export const stealthTargets = (unit: Unit, tile: Tile, game: Game): Unit[] => {
  if (!unitEntry(unit)?.abilities?.includes('stealthAttack')) {
    return [];
  }

  const inCity = game.cities.getByTile(tile) !== null;

  const seen = game.units.getByTile(tile).filter(
    (other) =>
      !other.destroyed() &&
      isEnemy(unit.player(), other.player(), game) &&
      // Those aboard a ship at sea go down with it, and aren't there to be picked.
      (inCity || !game.transports.hasUnit(other)) &&
      isSeenBy(other, unit.player(), game.rules)
  );

  if (seen.length < 2) {
    return [];
  }

  const standing = (target: Unit): number =>
      defenceAgainst(unit, target, game) * target.hitPoints()[0],
    weakest = new Map<Function, Unit>();

  seen
    .filter((other) => mayPick(unit, other, inCity))
    .forEach((other) => {
      const Type = other.sourceClass(),
        best = weakest.get(Type);

      if (best === undefined || standing(other) < standing(best)) {
        weakest.set(Type, other);
      }
    });

  return [...weakest.values()];
};

/** The one of `targets` whose type is called `name`, or the first if nobody is named. None if they have gone. */
export const pickTarget = (targets: Unit[], name?: unknown): Unit | null =>
  (name === undefined
    ? targets[0]
    : targets.find((target) => typeNameOf(target.sourceClass()) === name)) ??
  null;

/** Whom an attack under way was aimed at, by who makes it. */
const aims = new WeakMap<Unit, Unit>();

export const aimOf = (unit: Unit): Unit | null => aims.get(unit) ?? null;

/** Does `attack` with `unit`'s aim on `target`, or nothing without one. */
export const aiming = (
  unit: Unit,
  target: Unit | null,
  attack: () => void
): void => {
  if (target === null) {
    return;
  }

  aims.set(unit, target);

  try {
    attack();
  } finally {
    aims.delete(unit);
  }
};
