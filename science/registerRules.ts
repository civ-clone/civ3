import action from './Rules/Player/action';
import added from './Rules/Player/added';
import complete from './Rules/Research/complete';
import cost from './Rules/Research/cost';
import processYield from './Rules/City/process-yield';
import {
  deriveRequirementsRules,
  futureTechnology,
} from './Rules/Research/requirements';
import requiresAdvances from './Requirements';
import { ResearchTime } from './ResearchTime';
import started from './Rules/Research/started';
import freeAdvances from './Rules/Research/free-advances';
import { costOf } from './lib/freeAdvance';
import { registerFreeAdvances } from '@civ-clone/base-science-free-advance/freeAdvanceRules';
import time from './Rules/Research/time';
import turnStart from './Rules/Player/turn-start';
import { Game, defaultGame } from '@civ-clone/core-game';

export const register = (game: Game): void => {
  game.classes.register(ResearchTime);
  registerFreeAdvances(game, 'civ3-science', costOf);

  game.rules.register(
    ...action(game.playerResearch),
    ...added(game.advances, game.playerResearch, game.rules),
    ...complete(game.engine),
    ...cost({
      clientRegistry: game.clients,
      gameDifficultyRegistry: game.difficulty,
      interactionRegistry: game.interactions,
      landMassRegistry: game.landMasses,
      playerRegistry: game.players,
      playerResearchRegistry: game.playerResearch,
      ruleRegistry: game.rules,
    }),
    ...processYield(game.playerResearch, game.rules, game.playerGovernments)
  );

  // Which advances a player can research, from the entries in `Requirements`: their rules land where the research
  //  rules always were, so nothing else moves in the order rules run.
  game.requirements.add(deriveRequirementsRules, ...requiresAdvances);

  game.rules.register(
    futureTechnology(game.advances),
    ...started(game.engine),
    ...turnStart(game.playerResearch, game.rules),
    ...time(game),
    ...freeAdvances(game)
  );
};

// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
register(defaultGame);

export default register;
