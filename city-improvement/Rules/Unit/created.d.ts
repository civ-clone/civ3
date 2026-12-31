import { Air, Land, Naval } from '../../../unit/Types';
import BuildingEntry from '../../BuildingEntry';
import Created from '@civ-clone/core-unit/Rules/Created';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** The units each kind of building trains. */
export declare const trained: {
  land: typeof Land;
  sea: typeof Naval;
  air: typeof Air;
};
/** Whether `entry` trains, and mends, units like `unit`. */
export declare const trains: (entry: BuildingEntry, unit: Unit) => boolean;
/**
 * A unit that can fight is a veteran from a city with Barracks (or a Harbour or an Airport, for ships and aircraft), its
 *  own or a Wonder's. It is granted as a promotion, so an add-on can give something else in its place.
 */
export declare const getRules: (
  table: BuildingEntry[],
  game: Pick<
    Game,
    | 'cityImprovements'
    | 'landMasses'
    | 'playerResearch'
    | 'rules'
    | 'unitImprovements'
  >
) => Created[];
export default getRules;
