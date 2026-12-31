import City from '@civ-clone/core-city/City';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import baseIsDefeated from '@civ-clone/base-player/lib/isDefeated';
import isHuman from '../../difficulty/isHuman';

export const isDefeated = (
  player: Player,
  cityRegistry: CityRegistry,
  unitRegistry: UnitRegistry,
  clientRegistry: ClientRegistry,
  leaving: City | Unit | null = null,
  settlersKeepAlive: boolean = isHuman(player, clientRegistry)
): boolean =>
  baseIsDefeated(
    player,
    cityRegistry,
    unitRegistry,
    leaving,
    settlersKeepAlive
      ? (unit: Unit): boolean => unit.hasTrait(FoundsCities)
      : null
  );

export default isDefeated;
