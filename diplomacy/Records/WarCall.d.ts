import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';
export declare class WarCall extends RelationRecord {
  private _against;
  private _gold;
  private _negotiation;
  constructor(
    caller: Player,
    person: Player,
    against: Player,
    gold: number,
    negotiation: Negotiation | null,
    ...args: (RuleRegistry | Turn)[]
  );
  against(): Player;
  caller(): Player;
  gold(): number;
  negotiation(): Negotiation | null;
  person(): Player;
  value(): number;
}
export default WarCall;
