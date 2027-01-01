import { hidesNationality } from './nationality';
import { IBuildable } from '@civ-clone/core-city-build/Buildable';
import { Irrigation, Mine, Railroad, Road } from '../../world/TileImprovements';
import { Land as LandUnit, Naval } from '../Types';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import {
  TreatyLevel,
  hasTreatyLevel,
} from '@civ-clone/base-diplomacy/lib/treatyLevel';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { isFightingUnit } from '../../mobilisation/lib/military';
import { isA } from '@civ-clone/core-unit/traits';
import { WorkedTileRegistry } from '@civ-clone/core-city/WorkedTileRegistry';
import { holderOf as territoryHolderOf } from '@civ-clone/core-territory/TileOwner';

/** Whether nobody minds `unit` on their land: one that doesn't fight, which guns do, though they have no attack. */
export const isHarmless = (unit: Unit): boolean =>
  unit.hasTrait(NonCombatant) &&
  !isFightingUnit(unit.sourceClass() as unknown as IBuildable);

export const treatyPartner = (
  unit: Unit,
  tile: Tile,
  interactionRegistry: InteractionRegistry,
  tileImprovementRegistry: TileImprovementRegistry,
  workedTileRegistry: WorkedTileRegistry,
  holderOf: (tile: Tile) => Player | null = territoryHolderOf
): Player | null => {
  const onLand = isA(unit, LandUnit);

  // Nobody can say whose it is, to complain of it.
  if (hidesNationality(unit)) {
    return null;
  }

  if ((!onLand && !isA(unit, Naval)) || isHarmless(unit)) {
    return null;
  }

  const holder = holderOf(tile);

  // Without borders, a ship trespasses on nobody's.
  if (holder === null && !onLand) {
    return null;
  }

  const workedTile =
    holder === null ? workedTileRegistry.getByTile(tile) : null;

  if (holder === null && workedTile === null) {
    return null;
  }

  const partner = holder ?? workedTile!.city().player();

  if (
    partner === unit.player() ||
    !hasTreatyLevel(
      { interactionRegistry },
      unit.player(),
      partner,
      TreatyLevel.Peace
    ) ||
    (holder === null &&
      !tileImprovementRegistry
        .getByTile(tile)
        .some((improvement: TileImprovement): boolean =>
          [Irrigation, Mine, Railroad, Road].some(
            (Improvement: typeof TileImprovement): boolean =>
              improvement instanceof Improvement
          )
        ))
  ) {
    return null;
  }

  return partner;
};

export default treatyPartner;
