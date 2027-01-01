import { EffectDescription } from '@civ-clone/core-rule/Description';
import { UnitEntry } from '../unitTable';
/** What `entry`'s unit can do beyond its numbers, and what it can't, as its rules describe it for the Civilopedia. */
export declare const describedUnit: (entry: UnitEntry) => EffectDescription[];
export default describedUnit;
