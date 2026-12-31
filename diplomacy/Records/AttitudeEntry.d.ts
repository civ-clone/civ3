import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';
/**
 * One thing `holder` remembers of `toward`, and how much it counts for: below 0 for them, above it against. There's one
 *  for each cause (`lib/attitude`), which grows as it happens again.
 */
export declare class AttitudeEntry extends RelationRecord {
  private _cause;
  private _holder;
  private _toward;
  private _value;
  constructor(
    holder: Player,
    toward: Player,
    cause: string,
    value: number,
    ...args: (RuleRegistry | Turn)[]
  );
  cause(): string;
  holder(): Player;
  setValue(value: number): void;
  toward(): Player;
  value(): number;
}
export default AttitudeEntry;
