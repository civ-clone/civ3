import Player from '@civ-clone/core-player/Player';

/** Why a city is no more: whoever took it had no use for it. */
export class Razed {
  private _by: Player;
  private _loser: Player;

  constructor(by: Player, loser: Player) {
    this._by = by;
    this._loser = loser;
  }

  by(): Player {
    return this._by;
  }

  /** Whose city it was. */
  loser(): Player {
    return this._loser;
  }
}

export default Razed;
