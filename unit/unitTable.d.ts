import Advance from '@civ-clone/core-science/Advance';
import Civilization from '@civ-clone/core-civilization/Civilization';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Unit from '@civ-clone/core-unit/Unit';
/** What a unit can do beyond moving, attacking and defending. */
export type UnitAbility = 'blitz' | 'controlsZone' | 'allTerrainAsRoad' | 'amphibious' | 'wheeled' | 'radar' | 'hiddenNationality' | 'enslaves' | 'stealthAttack' | 'lethalToLand' | 'lethalToSea' | 'sinksInSea' | 'sinksInOcean' | 'draftable' | 'detectsInvisible';
/** How a unit bombards: `rate` shots, each at `strength`, at up to `range` tiles, and 0 only in defence of its own tile. */
export type Bombard = {
    strength: number;
    range: number;
    rate: number;
    /** Whether it may leave a crater. */
    craters?: boolean;
};
/** A unit as the rules list it. */
/** What a computer player can use a unit for, as the rules file lists them. */
export type UnitJob = 'offence' | 'defence' | 'artillery' | 'exploration' | 'army' | 'cruiseMissile' | 'bombing' | 'airSuperiority' | 'warship' | 'airlift' | 'transport' | 'carrier' | 'workers' | 'settlers' | 'leader' | 'nuke' | 'icbm' | 'missileCarrier';
export interface UnitEntry {
    unit: typeof Unit;
    /** What a computer player uses it for, the first of them foremost. */
    jobs?: UnitJob[];
    /** The shields it costs. */
    cost: number;
    attack: number;
    defence: number;
    movement: number;
    /** The advance, and the resources a city must be joined to, to build it. */
    advance?: typeof Advance;
    resources?: (typeof TerrainFeature)[];
    /** What a city can upgrade it to. */
    upgradesTo?: typeof Unit;
    /** The only civilization that builds it, and what it builds it in place of. */
    civilization?: typeof Civilization;
    replaces?: (typeof Unit)[];
    bombard?: Bombard;
    /** How far, in tiles, its nuclear warhead reaches. It is used up. */
    nuclearRange?: number;
    /** How many units it carries. */
    carries?: number;
    /** Its strength against aircraft. */
    airDefence?: number;
    /** How far, in tiles, it flies on a mission. */
    operationalRange?: number;
    /** Hit points beyond those of its rank. */
    extraHitPoints?: number;
    /** How many citizens it takes from the city that builds it. */
    population?: number;
    /** Whether it can't be built, only made by a Wonder or won. */
    neverBuilt?: boolean;
    abilities?: UnitAbility[];
}
/** Every unit, in the order the game lists them, then those of one civilization, then the two that Wonders make and
 *  the two great leaders. */
export declare const unitTable: UnitEntry[];
/** What the rules say of `unit`, or `null` for one from another set. */
export declare const unitEntry: (unit: Unit | typeof Unit) => UnitEntry | null;
export default unitTable;
