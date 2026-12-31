import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';

/**
 * One thing `holder` remembers of `toward`, and how much it counts for: below 0 for them, above it against. There's one
 *  for each cause (`lib/attitude`), which grows as it happens again.
 */
export class AttitudeEntry extends RelationRecord {
  private _cause: string;
  private _holder: Player;
  private _toward: Player;
  private _value: number;

  constructor(
    holder: Player,
    toward: Player,
    cause: string,
    value: number,
    ...args: (RuleRegistry | Turn)[]
  ) {
    super(holder, toward, ...args);

    this._cause = cause;
    this._holder = holder;
    this._toward = toward;
    this._value = value;

    this.addKey('cause', 'holder', 'toward', 'value');
  }

  cause(): string {
    return this._cause;
  }

  holder(): Player {
    return this._holder;
  }

  setValue(value: number): void {
    this._value = value;
  }

  toward(): Player {
    return this._toward;
  }

  value(): number {
    return this._value;
  }
}

export default AttitudeEntry;
