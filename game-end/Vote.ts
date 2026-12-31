import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** Whom a person votes for in the United Nations, on one turn's election. */
export class Vote extends DataObject {
  private _candidate: Player;
  private _turn: number;
  private _voter: Player;

  constructor(voter: Player, candidate: Player, turn: number) {
    super();

    this._voter = voter;
    this._candidate = candidate;
    this._turn = turn;

    this.addKey('candidate', 'turn', 'voter');
  }

  candidate(): Player {
    return this._candidate;
  }

  turn(): number {
    return this._turn;
  }

  voter(): Player {
    return this._voter;
  }
}

/** The votes of the people who have been asked for one. */
export const votes = defineExtension('civ3-game-end:votes', {
  create: () => new EntityRegistry<Vote>(Vote),
  disposition: 'state',
});

export default Vote;
