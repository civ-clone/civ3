import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** The era that two civilizations had reached when the barbarians last looked. */
export class Uprising extends DataObject {
  private _era: number;

  constructor(era: number) {
    super();

    this._era = era;

    this.addKey('era');
  }

  era(): number {
    return this._era;
  }

  set(era: number): void {
    this._era = era;
  }
}

/** One in each game, once there is any. */
export const uprisings = defineExtension('civ3-barbarians:uprising', {
  create: () => new EntityRegistry<Uprising>(Uprising),
  disposition: 'state',
});

export default Uprising;
