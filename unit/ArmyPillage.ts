import Pillage, { TARGET } from '@civ-clone/base-unit-action-pillage/Pillage';
import PendingEffect from '@civ-clone/core-pending-effect/PendingEffect';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

/** An army pillages at once, and goes on its way. */
export class ArmyPillage extends Pillage {
  perform(...args: unknown[]): void {
    const [target] = args as [(TileImprovement | string)?];

    Pillage.complete(
      this,
      target === undefined
        ? undefined
        : new PendingEffect('civ3-unit:army-pillage', this.unit(), {
            [TARGET]:
              typeof target === 'string'
                ? target
                : typeNameOf(target.sourceClass()),
          })
    );
  }
}

export default ArmyPillage;
