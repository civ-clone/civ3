import { Game, defaultGame } from '@civ-clone/core-game';
import { buildRequirements, describedRequirements } from './Requirements';
import { allBuildings } from './lib/buildings';
import { buildingTable } from './buildingTable';
import cityBuild, { notBuiltRule } from './Rules/City/build';
import cityBuildCost from './Rules/City/build-cost';
import cityBuildPriority from './Rules/City/build-priority';
import cityCapitalization from './Rules/City/capitalization';
import cityCaptured from './Rules/City/captured';
import cityCost from './Rules/City/cost';
import cityCreated from './Rules/City/created';
import cityDestroyed from './Rules/City/destroyed';
import cityImprovementCreated from './Rules/CityImprovement/created';
import cityImprovementDestroyed from './Rules/CityImprovement/destroyed';
import cityLost from './Rules/City/lost';
import cityMeltdown from './Rules/City/meltdown';
import cityPollution from './Rules/City/pollution';
import cityTileYield from './Rules/City/tile-yield';
import cityYieldModifier from './Rules/City/yield-modifier';
import deriveBuildRules from '../city/lib/deriveBuildRules';
import unitCreated from './Rules/Unit/created';

/**
 * The rules every building plays by. Those whose effects a Wonder shares (`allBuildings`) are registered here once for
 *  them all; `wonder` adds only what is a Wonder's own.
 */
export const register = (game: Game): void => {
  game.rules.register(notBuiltRule(game));

  // Between the rules above and below, so that they run in the order they are read.
  game.requirements.add(deriveBuildRules(game), ...buildRequirements);
  game.requirements.add(null, ...describedRequirements);

  game.rules.register(
    ...cityBuild(buildingTable, game),
    ...cityBuildCost(buildingTable, game),
    ...cityBuildPriority(game),
    ...cityCapitalization(game),
    ...cityCaptured(game.cityImprovements),
    ...cityCost(allBuildings, game),
    ...cityCreated(game.cities, game.cityImprovements, game.rules),
    ...cityDestroyed(game.cityImprovements),
    ...cityLost(game.cityImprovements, game.engine),
    ...cityPollution(game),
    ...cityMeltdown(game),
    ...cityTileYield(allBuildings, game),
    ...cityYieldModifier(allBuildings, game),
    ...cityImprovementCreated(game.cityImprovements, game.engine),
    ...cityImprovementDestroyed(game.cityImprovements, game.engine),
    ...unitCreated(buildingTable, game)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
