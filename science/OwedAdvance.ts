import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** How many advances a person may still choose for nothing: kept, so that a saved game asks them again. */
export class OwedAdvance extends DataObject {
  private _count: number;
  private _player: Player;

  constructor(player: Player, count: number) {
    super();

    this._player = player;
    this._count = count;

    this.addKey('count', 'player');
  }

  count(): number {
    return this._count;
  }

  player(): Player {
    return this._player;
  }

  set(count: number): void {
    this._count = count;
  }
}

/** Who is owed any. */
export const owedAdvances = defineExtension('civ3-science:owed-advances', {
  create: () => new EntityRegistry<OwedAdvance>(OwedAdvance),
  disposition: 'state',
});

export default OwedAdvance;
