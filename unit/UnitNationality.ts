import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** Whose people a unit is of, where that isn't its owner's: one that was captured stays what it was. */
export class UnitNationality extends DataObject {
  private _nation: Player;
  private _unit: Unit;

  constructor(unit: Unit, nation: Player) {
    super();

    this._unit = unit;
    this._nation = nation;

    this.addKey('nation', 'unit');
  }

  nation(): Player {
    return this._nation;
  }

  unit(): Unit {
    return this._unit;
  }
}

export class UnitNationalityRegistry extends EntityRegistry<UnitNationality> {
  private _byUnit = this.index((entry: UnitNationality): Unit => entry.unit());

  constructor() {
    super(UnitNationality);
  }

  getByUnit(unit: Unit): UnitNationality | null {
    return this._byUnit.get(unit)[0] ?? null;
  }
}

/** Saved with the game. */
export const unitNationalities = defineExtension('civ3-unit:nationalities', {
  create: () => new UnitNationalityRegistry(),
  disposition: 'state',
});

export default UnitNationality;
