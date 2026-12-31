import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Land } from '../../../unit/Types';
import { Low } from '@civ-clone/core-rule/Priorities';
import Lost from '@civ-clone/core-city/Rules/Lost';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { isA } from '@civ-clone/core-unit/traits';

// A player lost a city, taken or destroyed, told once as theirs: `city:lost` with the
//  city, whose loss it is, who took or destroyed it (or `null`), and whether the city is gone.
export const getRules = (
  engine: Engine = engineInstance,
  unitRegistry: UnitRegistry = unitRegistryInstance
): Lost[] => [
  new Lost(
    'civ3-city:city/lost/emit',
    new Effect(
      (
        city: City,
        player: Player,
        by: Player | null,
        cause: unknown,
        destroyed: boolean
      ): void => {
        engine.emit('city:lost', city, player, by, destroyed);
      }
    )
  ),

  new Lost(
    'civ3-city:city/lost/destroy-ships-and-aircraft',
    new Low(),
    new Criterion(
      (
        city: City,
        player: Player,
        by: Player | null,
        cause: unknown,
        destroyed: boolean
      ): boolean => destroyed
    ),
    new Effect((city: City): void =>
      unitRegistry
        .getByTile(city.tile())
        .filter((unit: Unit): boolean => !isA(unit, Land))
        // Not a defender whose defeat destroyed the city: the attacker's win destroyed it first (`unit`'s High
        //  `unit/defeated/emit-and-destroy`), and, like those that went with the city already, as it supported them, or
        //  with its player, it is no longer on the square.
        .forEach((unit: Unit): void => {
          if (unit.destroyed()) {
            return;
          }

          unit.destroy();
        })
    )
  ),
];

export default getRules;
