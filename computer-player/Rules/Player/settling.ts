import CitySite, {
  CitySiteWorth,
} from '@civ-clone/base-strategy-ai/Rules/CitySite';
import { LandGame, LandWork } from '../../lib/landWork';
import { Settling, SettlingGame } from '../../lib/settling';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import SettlersFirst from '@civ-clone/base-strategy-ai/Rules/SettlersFirst';
import { TerrainJobValue } from '@civ-clone/base-strategy-terrain-work/lib/Unit/terrainWork';
import TerrainJobs from '@civ-clone/base-strategy-terrain-work/Rules/TerrainJobs';
import TerrainWorkSite from '@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite';
import TerrainWorkersWanted from '@civ-clone/base-strategy-ai/Rules/TerrainWorkersWanted';
import Tile from '@civ-clone/core-world/Tile';

const NO_SITE: CitySiteWorth = { worth: 0, crowded: false };

/**
 * What the shared computer players ask a rule set about settling and working the land: this is ours, as how the
 *  original's decide isn't known.
 */
export const getRules = (
  game: LandGame & SettlingGame
): (
  | CitySite
  | SettlersFirst
  | TerrainJobs
  | TerrainWorkersWanted
  | TerrainWorkSite
)[] => {
  const landWork = new LandWork(game),
    settling = new Settling(game);

  return [
    new CitySite(
      'civ3-computer-player:player/city-site',
      new Effect(
        (player: Player, tile: Tile): CitySiteWorth =>
          settling.site(player, tile) ?? NO_SITE
      )
    ),
    new SettlersFirst(
      'civ3-computer-player:city/settlers-first',
      new Criterion((city: City): boolean => settling.settlersFirst(city)),
      new Effect((): boolean => true)
    ),
    new TerrainWorkersWanted(
      'civ3-computer-player:player/workers-wanted',
      new Effect((player: Player): number => settling.workersWanted(player))
    ),
    new TerrainJobs(
      'civ3-computer-player:tile/terrain-jobs',
      new Effect((tile: Tile, player: Player): TerrainJobValue[] =>
        landWork.jobs(tile, player)
      )
    ),
    new TerrainWorkSite(
      'civ3-computer-player:tile/terrain-work-site',
      new Effect((tile: Tile, player: Player, job: string): boolean =>
        landWork.allows(tile, player, job)
      )
    ),
  ];
};

export default getRules;
