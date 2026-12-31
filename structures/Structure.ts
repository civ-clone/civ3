import Player from '@civ-clone/core-player/Player';
import PutUp from './Rules/PutUp';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';

/** Something Workers put up on the land, and are used up by, that serves only the player it belongs to. */
export class Structure extends TileImprovement {
  private _player: Player;

  constructor(tile: Tile, player: Player, ruleRegistry: RuleRegistry) {
    super(tile, ruleRegistry);

    this._player = player;

    this.addKey('player');

    ruleRegistry.process(PutUp, this);
  }

  player(): Player {
    return this._player;
  }

  setPlayer(player: Player): void {
    this._player = player;
  }
}

export default Structure;
