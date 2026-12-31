import { UnitEntry } from './unitTable';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { Rank } from './lib/rank';
import Unit from '@civ-clone/core-unit/Unit';
/** One who joined an army: what kind of unit it was, and how practised. */
export interface Member {
    entry: UnitEntry;
    rank: Rank;
}
/** Who is in an army. Each was a unit of its own until it joined, which is for good, so only its kind and rank are kept. */
export declare class ArmyMembers extends DataObject {
    private _army;
    private _kinds;
    private _ranks;
    constructor(army: Unit);
    army(): Unit;
    /** The names of their kinds, in the order they joined. */
    kinds(): string[];
    /** How practised each is. */
    ranks(): number[];
    add({ entry, rank }: Member): void;
    entries(): Member[];
}
export declare class ArmyMembersRegistry extends EntityRegistry<ArmyMembers> {
    private _byArmy;
    constructor();
    getByArmy(army: Unit): ArmyMembers | null;
}
/** Saved with the game. */
export declare const armyMembers: import("@civ-clone/core-game/Extension").Extension<ArmyMembersRegistry>;
export default ArmyMembers;
