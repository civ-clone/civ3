import { Game, defaultGame } from '@civ-clone/core-game';
import { buildRequirements, describedRequirements } from './Requirements';
import cityBuild from './Rules/City/build';
import cityBuildCost from './Rules/City/build-cost';
import cityBuildingComplete from './Rules/City/building-complete';
import cityCaptured from './Rules/City/captured';
import deriveBuildRules from '../city/lib/deriveBuildRules';
import playerAction from './Rules/Player/action';
import playerDefeated from './Rules/Player/defeated';
import spaceshipComputer from './Rules/Spaceship/computer';
import spaceshipFlight from './Rules/Spaceship/flight';
import turnEnd from './Rules/Turn/end';

export const register = (game: Game): void => {
  game.requirements.add(deriveBuildRules(game), ...buildRequirements);
  game.requirements.add(null, ...describedRequirements);

  game.rules.register(
    ...cityBuild(game),
    ...cityBuildCost(),
    ...cityBuildingComplete(game),
    ...cityCaptured(game),
    ...playerAction(game),
    ...playerDefeated(game),
    ...spaceshipComputer(),
    ...spaceshipFlight(game),
    ...turnEnd(game)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
