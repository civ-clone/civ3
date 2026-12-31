import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** A forest that was planted, and the name of the terrain it was planted on, which is there again once it's cleared. */
export class PlantedForest extends DataObject {
  private _tile: Tile;
  private _terrain: string;

  constructor(tile: Tile, terrain: string) {
    super();

    this._tile = tile;
    this._terrain = terrain;

    this.addKey('terrain', 'tile');
  }

  terrain(): string {
    return this._terrain;
  }

  tile(): Tile {
    return this._tile;
  }
}

export class PlantedForestRegistry extends EntityRegistry<PlantedForest> {
  private _byTile = this.index(
    (planted: PlantedForest): Tile => planted.tile()
  );

  constructor() {
    super(PlantedForest);
  }

  on(tile: Tile): PlantedForest | null {
    return this._byTile.get(tile)[0] ?? null;
  }
}

/** Saved with the game. */
export const plantedForests = defineExtension('civ3-world:planted-forests', {
  create: () => new PlantedForestRegistry(),
  disposition: 'state',
});

export default PlantedForest;
