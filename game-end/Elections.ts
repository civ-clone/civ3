import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** When the United Nations may next vote, and when they do. There is one at most, from when somebody has them. */
export class Elections extends DataObject {
  private _due: number;
  private _founder: Player;
  private _held: number | null = null;

  constructor(founder: Player, due: number) {
    super();

    this._founder = founder;
    this._due = due;

    this.addKey('due', 'founder', 'held');
  }

  /** The turn from which the founder is asked whether to hold the next. */
  due(): number {
    return this._due;
  }

  /** Whoever built the United Nations: it's theirs to ask for a vote, and they stand in each. */
  founder(): Player {
    return this._founder;
  }

  /** The turn of the last election called, which may be yet to come. */
  held(): number | null {
    return this._held;
  }

  call(turn: number, due: number): void {
    this._held = turn;
    this._due = due;
  }

  putOff(due: number): void {
    this._due = due;
  }

  passTo(founder: Player): void {
    this._founder = founder;
  }
}

/** Saved with the game. */
export const elections = defineExtension('civ3-game-end:elections', {
  create: () => new EntityRegistry<Elections>(Elections),
  disposition: 'state',
});

export default Elections;
