import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** A tile whose forest has given its shields: one planted there again gives none. */
export class ClearedForest extends DataObject {
  private _tile: Tile;

  constructor(tile: Tile) {
    super();

    this._tile = tile;

    this.addKey('tile');
  }

  tile(): Tile {
    return this._tile;
  }
}

export class ClearedForestRegistry extends EntityRegistry<ClearedForest> {
  private _byTile = this.index(
    (cleared: ClearedForest): Tile => cleared.tile()
  );

  constructor() {
    super(ClearedForest);
  }

  has(tile: Tile): boolean {
    return this._byTile.get(tile).length > 0;
  }
}

/** Saved with the game. */
export const clearedForests = defineExtension('civ3-city-orders:cleared', {
  create: () => new ClearedForestRegistry(),
  disposition: 'state',
});

export default ClearedForest;
