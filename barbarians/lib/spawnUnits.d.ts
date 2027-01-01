import baseSpawnUnits, {
  createUnit,
} from '@civ-clone/base-barbarians/lib/spawnUnits';
export { createUnit };
/**
 * As `base-barbarians` has it, but for whoever may not be on that tile (`CanEnter`), such as a natural wonder's: they don't
 *  appear. It is only to be asked of a unit, so each is made before it's known.
 */
export declare const spawnUnits: typeof baseSpawnUnits;
export default spawnUnits;
