import CitySite from '@civ-clone/base-strategy-ai/Rules/CitySite';
import { LandGame } from '../../lib/landWork';
import { SettlingGame } from '../../lib/settling';
import SettlersFirst from '@civ-clone/base-strategy-ai/Rules/SettlersFirst';
import TerrainJobs from '@civ-clone/base-strategy-terrain-work/Rules/TerrainJobs';
import TerrainWorkSite from '@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite';
import TerrainWorkersWanted from '@civ-clone/base-strategy-ai/Rules/TerrainWorkersWanted';
/**
 * What the shared computer players ask a rule set about settling and working the land: this is ours, as how the
 *  original's decide isn't known.
 */
export declare const getRules: (
  game: LandGame & SettlingGame
) => (
  | CitySite
  | SettlersFirst
  | TerrainJobs
  | TerrainWorkersWanted
  | TerrainWorkSite
)[];
export default getRules;
