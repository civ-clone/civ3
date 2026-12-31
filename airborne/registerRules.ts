import { Game, defaultGame } from '@civ-clone/core-game';
import Paradropped from '@civ-clone/base-unit-action-paradrop/UnitImprovements/Paradropped';
import action from './Rules/Unit/action';
import airliftRules from '@civ-clone/base-unit-action-airlift/lib/airliftRules';
import moved from './Rules/Unit/moved';
import paradropRules from '@civ-clone/base-unit-action-paradrop/lib/paradropRules';

export const register = (game: Game): void => {
  game.classes.register(Paradropped);
  game.rules.register(
    ...action(game),
    ...moved(game),
    ...airliftRules('civ3-airborne', {
      pendingEffectRegistry: game.pendingEffects,
    }),
    ...paradropRules('civ3-airborne', {
      unitImprovementRegistry: game.unitImprovements,
    })
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
