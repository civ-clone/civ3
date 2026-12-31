import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';

/**
 * `helper` was called on to help `helped`, who `against` attacked at home. Kept until either makes peace with `against`:
 *  for `helper` to do so first is to go back on their pact (`lib/protection`).
 */
export class AidGiven extends RelationRecord {
  private _against: Player;

  constructor(
    helper: Player,
    helped: Player,
    against: Player,
    ...args: (RuleRegistry | Turn)[]
  ) {
    super(helper, helped, ...args);

    this._against = against;

    this.addKey('against');
  }

  against(): Player {
    return this._against;
  }

  helped(): Player {
    return this.players()[1];
  }

  helper(): Player {
    return this.players()[0];
  }

  value(): number {
    return 1;
  }
}

export default AidGiven;
