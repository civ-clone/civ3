import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';

export class FoughtRecord extends RelationRecord {
  constructor(fighter: Player, foe: Player, ...args: (RuleRegistry | Turn)[]) {
    super(fighter, foe, ...args);
  }

  fighter(): Player {
    return this.players()[0];
  }

  foe(): Player {
    return this.players()[1];
  }

  value(): number {
    return 1;
  }
}

export default FoughtRecord;
