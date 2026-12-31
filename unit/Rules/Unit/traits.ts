import {
  ArmyUnit,
  Fighter,
  F15,
  JetFighter,
  Nuclear,
  NuclearSubmarine,
  Settlers,
  StealthFighter,
  Submarine,
  TacticalNuclear,
  Workers,
  Carrier,
} from '../../Units';
import { UnitEntry, unitTable } from '../../unitTable';
import { Air, Land } from '../../Types';
import UnitTraits, { unitTraits } from '@civ-clone/core-unit/Rules/UnitTraits';
import Carries from '@civ-clone/base-unit-trait-carries/Carries';
import CoastBound from '@civ-clone/base-unit-trait-coast-bound/CoastBound';
import DetectsSubmerged from '@civ-clone/base-unit-trait-detects-submerged/DetectsSubmerged';
import Detonates from '@civ-clone/base-unit-trait-detonates/Detonates';
import Fortifies from '@civ-clone/base-unit-trait-fortifies/Fortifies';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import IgnoresZoneOfControl from '@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl';
import Interceptor from '@civ-clone/base-unit-trait-interceptor/Interceptor';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import Submerged from '@civ-clone/base-unit-trait-submerged/Submerged';
import Terraforms from '@civ-clone/base-unit-trait-terraforms/Terraforms';
import Unit from '@civ-clone/core-unit/Unit';

/** The prefix of every trait declaration's id: `civ3-unit:unit/trait/<Unit>/<Trait>`. */
export const TRAIT_RULE_PREFIX = 'civ3-unit:unit/trait';

type Traits = Parameters<typeof unitTraits>[2][];

const isLand = ({ unit }: UnitEntry): boolean =>
    Object.prototype.isPrototypeOf.call(Land, unit),
  // What each unit can do that the table has no number for.
  own = new Map<typeof Unit, Traits>([
    [Settlers, [FoundsCities]],
    [Workers, [Terraforms]],
    [TacticalNuclear, [Detonates]],
    [Nuclear, [Detonates]],
    // May attack a tile holding only aircraft.
    [Fighter, [Interceptor]],
    [JetFighter, [Interceptor]],
    [F15, [Interceptor]],
    [StealthFighter, [Interceptor]],
    // May not attack a tile of land, and is seen only by what detects it (`Seen`).
    [Submarine, [Submerged]],
    [NuclearSubmarine, [Submerged]],
  ]),
  // What each ship that doesn't carry land units has room for.
  carried = new Map<typeof Unit, typeof Unit>([
    [Carrier, Air],
    [NuclearSubmarine, TacticalNuclear],
  ]);

/** What `entry`'s unit can do beyond what its domain (`Land`, `Naval`, `Air`) gives it. */
export const traitsOf = (entry: UnitEntry): Traits => [
  // Nothing stops a unit walking past an enemy here: at most it is shot at as it goes.
  IgnoresZoneOfControl,
  ...(isLand(entry) ? [Fortifies] : []),
  // Never attacks or captures: artillery included, which only bombards.
  // An army's attack is its members'.
  ...(entry.attack === 0 && entry.unit !== ArmyUnit ? [NonCombatant] : []),
  ...(entry.abilities?.includes('sinksInSea') ? [CoastBound] : []),
  ...(entry.abilities?.includes('detectsInvisible') ? [DetectsSubmerged] : []),
  ...(entry.carries === undefined
    ? []
    : [new Carries(carried.get(entry.unit) ?? Land)]),
  ...(own.get(entry.unit) ?? []),
];

export const getRules = (): UnitTraits[] =>
  unitTable.flatMap((entry): UnitTraits[] =>
    unitTraits(TRAIT_RULE_PREFIX, entry.unit, ...traitsOf(entry))
  );

export default getRules;
