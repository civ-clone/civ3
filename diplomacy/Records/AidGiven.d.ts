import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';
/**
 * `helper` was called on to help `helped`, who `against` attacked at home. Kept until either makes peace with `against`:
 *  for `helper` to do so first is to go back on their pact (`lib/protection`).
 */
export declare class AidGiven extends RelationRecord {
  private _against;
  constructor(
    helper: Player,
    helped: Player,
    against: Player,
    ...args: (RuleRegistry | Turn)[]
  );
  against(): Player;
  helped(): Player;
  helper(): Player;
  value(): number;
}
export default AidGiven;
