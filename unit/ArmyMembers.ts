import { UnitEntry, unitTable } from './unitTable';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { Rank } from './lib/rank';
import Unit from '@civ-clone/core-unit/Unit';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** One who joined an army: what kind of unit it was, and how practised. */
export interface Member {
  entry: UnitEntry;
  rank: Rank;
}

/** Who is in an army. Each was a unit of its own until it joined, which is for good, so only its kind and rank are kept. */
export class ArmyMembers extends DataObject {
  private _army: Unit;
  private _kinds: string[] = [];
  private _ranks: number[] = [];

  constructor(army: Unit) {
    super();

    this._army = army;

    this.addKey('army', 'kinds', 'ranks');
  }

  army(): Unit {
    return this._army;
  }

  /** The names of their kinds, in the order they joined. */
  kinds(): string[] {
    return this._kinds;
  }

  /** How practised each is. */
  ranks(): number[] {
    return this._ranks;
  }

  add({ entry, rank }: Member): void {
    this._kinds = [...this._kinds, entry.unit.name];
    this._ranks = [...this._ranks, rank];
  }

  entries(): Member[] {
    return this._kinds.flatMap((kind, index): Member[] => {
      const entry = unitTable.find(({ unit }) => unit.name === kind);

      return entry === undefined
        ? []
        : [{ entry, rank: this._ranks[index] as Rank }];
    });
  }
}

export class ArmyMembersRegistry extends EntityRegistry<ArmyMembers> {
  private _byArmy = this.index((members: ArmyMembers): Unit => members.army());

  constructor() {
    super(ArmyMembers);
  }

  getByArmy(army: Unit): ArmyMembers | null {
    return this._byArmy.get(army)[0] ?? null;
  }
}

/** Saved with the game. */
export const armyMembers = defineExtension('civ3-unit:army-members', {
  create: () => new ArmyMembersRegistry(),
  disposition: 'state',
});

export default ArmyMembers;
