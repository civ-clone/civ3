import { UnitEntry, unitTable } from '../../unitTable';
import { Capacity, CargoWeight } from '@civ-clone/core-unit-transport/Yields';
import {
  TransportRegistry,
  instance as transportRegistryInstance,
} from '@civ-clone/core-unit-transport/TransportRegistry';
import {
  Yield as UnitYield,
  unitYield,
} from '@civ-clone/core-unit/Rules/Yield';
import { BaseYield } from '@civ-clone/core-unit/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import { Hills, Mountains, Volcano } from '../../../world/Terrains';
import { Movement, Visibility } from '@civ-clone/core-unit/Yields';
import { Land, Naval } from '../../Types';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
import hasCivilizationTrait from '../../../civilization/lib/hasCivilizationTrait';

/** What a Seafaring civilization's ships have besides. */
export const SEAFARING_MOVES = 1;

/** How far, in tiles, a land unit sees from higher ground, as one with radar does from anywhere. */
export const SIGHT_FROM_HEIGHTS = 2;

/**
 * Each unit's attack, defence, movement and visibility before any modifier, as the unit table has them.
 */
export const baseStats = unitTable.map(
  ({ unit, attack, defence, movement, abilities }) =>
    [unit, attack, defence, movement, abilities?.includes('radar') ? 2 : 1] as [
      typeof Unit,
      number?,
      number?,
      number?,
      number?
    ]
);

export const getRules = (
  transportRegistry: TransportRegistry = transportRegistryInstance
): (UnitYield | BaseYield)[] => [
  ...baseStats.flatMap(
    ([UnitType, attack = 1, defence = 1, movement = 1, visibility = 1]: [
      typeof Unit,
      number?,
      number?,
      number?,
      number?
    ]): (UnitYield | BaseYield)[] =>
      unitYield(UnitType, attack, defence, movement, visibility)
  ),

  new UnitYield(
    'civ3-unit:unit/yield/seafaring',
    new Criterion(
      (unit: Unit, unitYield: Yield): unitYield is Movement =>
        unitYield instanceof Movement
    ),
    new Criterion(
      (unit: Unit): boolean =>
        unit instanceof Naval &&
        hasCivilizationTrait(unit.player(), 'seafaring')
    ),
    new Effect((unit: Unit, unitYield: Yield): void =>
      unitYield.add(SEAFARING_MOVES, 'seafaring')
    )
  ),

  new UnitYield(
    'civ3-unit:unit/yield/heights',
    new Criterion(
      (unit: Unit, unitYield: Yield): unitYield is Visibility =>
        unitYield instanceof Visibility
    ),
    new Criterion(
      (unit: Unit): boolean =>
        unit instanceof Land &&
        [Hills, Mountains, Volcano].some(
          (High) => unit.tile().terrain() instanceof High
        )
    ),
    new Effect((unit: Unit, unitYield: Yield): void =>
      unitYield.add(
        Math.max(0, SIGHT_FROM_HEIGHTS - unitYield.value()),
        'heights'
      )
    )
  ),

  ...unitTable
    .filter(({ carries }) => carries !== undefined)
    .map(
      ({ unit, carries }: UnitEntry) =>
        [unit, carries!] as [typeof Unit, number]
    )
    .flatMap(([UnitType, capacity]) => [
      new UnitYield(
        `civ3-unit:unit/yield/capacity/${UnitType.name}`,
        new Criterion(
          (unit: Unit, unitYield: Yield): unitYield is Capacity =>
            unitYield instanceof Capacity
        ),
        new Criterion((unit: Unit): boolean => unit instanceof UnitType),
        new Effect((unit: Unit, unitYield: Yield): void =>
          unitYield.set(capacity)
        )
      ),
      new UnitYield(
        `civ3-unit:unit/yield/cargo-weight/${UnitType.name}`,
        new Criterion(
          (unit: Unit, unitYield: Yield): unitYield is CargoWeight =>
            unitYield instanceof CargoWeight
        ),
        new Effect((unit: Unit | ITransport, unitYield: Yield): void =>
          unitYield.set(
            transportRegistry.getByTransport(unit as ITransport).length
          )
        )
      ),
    ]),
];

export default getRules;
