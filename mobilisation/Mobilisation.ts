import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** A civilization that has turned everything to making war, and the turn it did. */
export class Mobilisation extends DataObject {
  private _player: Player;
  private _since: number;

  constructor(player: Player, since: number) {
    super();

    this._player = player;
    this._since = since;

    this.addKey('player', 'since');
  }

  player(): Player {
    return this._player;
  }

  since(): number {
    return this._since;
  }
}

export class MobilisationRegistry extends EntityRegistry<Mobilisation> {
  private _byPlayer = this.index(
    (mobilisation: Mobilisation): Player => mobilisation.player()
  );

  constructor() {
    super(Mobilisation);
  }

  getByPlayer(player: Player): Mobilisation | null {
    return this._byPlayer.get(player)[0] ?? null;
  }
}

export const mobilisations = defineExtension('civ3-mobilisation:mobilised', {
  create: () => new MobilisationRegistry(),
  disposition: 'state',
});

export default Mobilisation;
