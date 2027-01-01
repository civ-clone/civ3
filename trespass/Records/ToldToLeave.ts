import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';

/**
 * `holder` has told `trespasser` to get their units off its land: asked at first, and then, if it's `isOrder`, to leave or
 *  fight. An order to a person waits for their turn to be answered.
 */
export class ToldToLeave extends RelationRecord {
  private _holder: Player;
  private _isOrder: boolean;
  private _trespasser: Player;

  constructor(
    holder: Player,
    trespasser: Player,
    isOrder: boolean,
    ...args: (RuleRegistry | Turn)[]
  ) {
    super(holder, trespasser, ...args);

    this._holder = holder;
    this._isOrder = isOrder;
    this._trespasser = trespasser;

    this.addKey('holder', 'isOrder', 'trespasser');
  }

  holder(): Player {
    return this._holder;
  }

  /** Whether it's an order they have yet to answer. */
  isOrder(): boolean {
    return this._isOrder;
  }

  setOrder(isOrder: boolean): void {
    this._isOrder = isOrder;
  }

  trespasser(): Player {
    return this._trespasser;
  }

  value(): number {
    return 1;
  }
}

export default ToldToLeave;
