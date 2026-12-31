import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';

/** `holder` failed to plant a spy on `host`, who is on the lookout for another: none can be tried until that passes. */
export class SpiesWatchedFor extends RelationRecord {
  constructor(holder: Player, host: Player, ...args: (RuleRegistry | Turn)[]) {
    super(holder, host, ...args);
  }

  holder(): Player {
    return this.players()[0];
  }

  host(): Player {
    return this.players()[1];
  }

  value(): number {
    return 1;
  }
}

export default SpiesWatchedFor;
