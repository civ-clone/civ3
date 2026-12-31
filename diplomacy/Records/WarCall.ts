import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';

export class WarCall extends RelationRecord {
  private _against: Player;
  private _gold: number;
  private _negotiation: Negotiation | null;

  constructor(
    caller: Player,
    person: Player,
    against: Player,
    gold: number,
    negotiation: Negotiation | null,
    ...args: (RuleRegistry | Turn)[]
  ) {
    super(caller, person, ...args);

    this._against = against;
    this._gold = gold;
    this._negotiation = negotiation;

    this.addKey('against', 'gold', 'negotiation');
  }

  against(): Player {
    return this._against;
  }

  caller(): Player {
    return this.players()[0];
  }

  gold(): number {
    return this._gold;
  }

  // The audience the call was made in; null while it waits for one.
  negotiation(): Negotiation | null {
    return this._negotiation;
  }

  person(): Player {
    return this.players()[1];
  }

  value(): number {
    return 1;
  }
}

export default WarCall;
