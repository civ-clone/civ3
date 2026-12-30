import { UnitUpkeepGame } from '../../lib/unitUpkeep';
import Income from '@civ-clone/core-treasury/Rules/Income';
/** What a turn brings in and costs, as `city/process-yield/gold` and the units' upkeep move it. */
export declare const getRules: (game: UnitUpkeepGame) => Income[];
export default getRules;
