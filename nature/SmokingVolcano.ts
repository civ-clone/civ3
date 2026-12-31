import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { defineExtension } from '@civ-clone/core-game';

/** How many turns a volcano smokes before it erupts: no source has the number, so this is ours. */
export const SMOKING_TURNS = 2;

/** A volcano that is about to erupt, for whoever lives near it to see. */
export class SmokingVolcano extends DataObject {
  private _tile: Tile;
  private _turnsLeft: number = SMOKING_TURNS;

  constructor(tile: Tile) {
    super();

    this._tile = tile;

    this.addKey('tile', 'turnsLeft');
  }

  tile(): Tile {
    return this._tile;
  }

  turnsLeft(): number {
    return this._turnsLeft;
  }

  pass(): void {
    this._turnsLeft--;
  }
}

/** Saved with the game. */
export const smokingVolcanoes = defineExtension('civ3-nature:smoking', {
  create: () => new EntityRegistry<SmokingVolcano>(SmokingVolcano),
  disposition: 'state',
});

export default SmokingVolcano;
