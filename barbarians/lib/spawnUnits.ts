import baseSpawnUnits, {
  createUnit,
} from '@civ-clone/base-barbarians/lib/spawnUnits';
import { canEnter } from '@civ-clone/core-unit/Rules/CanEnter';

export { createUnit };

/**
 * As `base-barbarians` has it, but for whoever may not be on that tile (`CanEnter`), such as a natural wonder's: they don't
 *  appear. It is only to be asked of a unit, so each is made before it's known.
 */
export const spawnUnits: typeof baseSpawnUnits = (
  player,
  tile,
  types,
  ruleRegistry,
  transport
) =>
  baseSpawnUnits(player, tile, types, ruleRegistry, transport).filter(
    (unit) => {
      const may = canEnter(unit, tile, tile, ruleRegistry);

      if (!may) {
        unit.destroy();
      }

      return may;
    }
  );

export default spawnUnits;
