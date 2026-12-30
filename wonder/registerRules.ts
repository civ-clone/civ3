import {
  dropBuiltWonderRules,
  wonderBuiltRules,
  wonderDestroyedRules,
  wonderObsoleteRules,
} from '@civ-clone/base-wonder/lib/lifecycleRules';
import {
  freeResearchOnCompletion,
  freeResearchStartedRules,
} from '@civ-clone/base-wonder/lib/freeResearch';
import { Game, defaultGame } from '@civ-clone/core-game';
import { ManhattanProject, TheoryOfEvolution } from './Wonders';
import { buildRequirements, describedRequirements } from './Requirements';
import { Naval } from '../unit/Types';
import { Production } from '../city/Yields';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { builtOnceRule } from '@civ-clone/base-wonder/lib/buildRules';
import cityBuild from './Rules/City/build';
import { costRules } from '../city-improvement/Rules/City/build-cost';
import deriveBuildRules from '../city/lib/deriveBuildRules';
import { isA } from '@civ-clone/core-unit/traits';
import playerResearchComplete from './Rules/Player/research-complete';
import playerTurnStart from './Rules/Player/turn-start';
import { siteRules } from '../city-improvement/Rules/City/build';
import { smallWonderTable } from './smallWonderTable';
import unitYield from './Rules/Unit/yield';
import { wonderPriorityRules } from '@civ-clone/base-wonder/lib/buildPriority';
import { wonderTable } from './wonderTable';

const AREA = 'civ3-wonder',
  FREE_ADVANCES = 'civ3-wonder:free-advances',
  wonders = [...wonderTable, ...smallWonderTable];

/** What is a Wonder's own: what it does as a building does is `city-improvement`'s. */
export const register = (game: Game): void => {
  game.rules.register(
    builtOnceRule(AREA, game.wonders, game.cityImprovements),
    ...cityBuild(smallWonderTable, game),
    ...siteRules(wonders, AREA, game)
  );

  game.requirements.add(deriveBuildRules(game), ...buildRequirements);
  game.requirements.add(null, ...describedRequirements);

  game.rules.register(
    ...costRules(wonders, AREA),
    ...wonderPriorityRules(
      AREA,
      {
        Production,
        isShip: (unit) => isA(unit, Naval),
        forShips: wonderTable
          .filter(({ shipMoves }) => shipMoves !== undefined)
          .map(({ building }) => building as typeof Wonder),
        neverWanted: [ManhattanProject],
      },
      game.cities,
      game.cityBuilds,
      game.playerResearch,
      game.units,
      game.requirements
    ),
    ...wonderBuiltRules(game.cityBuilds, game.wonders, game.engine),
    freeResearchOnCompletion(
      TheoryOfEvolution,
      FREE_ADVANCES,
      wonderTable.find(({ building }) => building === TheoryOfEvolution)!
        .freeAdvances!,
      game.playerResearch,
      game.pendingEffects
    ),
    ...freeResearchStartedRules(FREE_ADVANCES, game.pendingEffects),
    ...wonderDestroyedRules(game.wonders),
    ...dropBuiltWonderRules(
      AREA,
      Production,
      game.cityBuilds,
      game.wonders,
      game.cityImprovements
    ),
    ...playerResearchComplete(wonderTable, game),
    ...playerTurnStart(wonders, game),
    ...unitYield(wonderTable, game),
    ...wonderObsoleteRules(game.engine)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
