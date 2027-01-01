import { Air, Land, Naval } from '../../unit/Types';
import BuildingEntry from '../BuildingEntry';
import { EffectDescription } from '@civ-clone/core-rule/Description';
/** The units each kind of building trains, and mends. */
export declare const trained: {
  land: typeof Land;
  sea: typeof Naval;
  air: typeof Air;
};
/**
 * What `entry` does that no rule of its own says, as the rules describe it for the Civilopedia. What its yields, its
 *  culture, its content citizens and the like come to is said by the rules that add them.
 */
export declare const describedBuilding: (
  entry: BuildingEntry
) => EffectDescription[];
/** What Wealth turns shields into, `before` and `after` Economics: so many shields for a gold. */
export declare const describedWealth: (
  Wealth: Function,
  before: number,
  after: number
) => EffectDescription[];
export default describedBuilding;
