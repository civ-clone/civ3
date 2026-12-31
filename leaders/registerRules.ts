import { Game, defaultGame } from '@civ-clone/core-game';
import AgeOfScience from './AgeOfScience';
import action from './Rules/Unit/action';
import build from './Rules/City/build';
import defeated from './Rules/Unit/defeated';
import playerTurnStart from './Rules/Player/turn-start';
import researchComplete from './Rules/Research/complete';
import yieldModifier from './Rules/City/yield-modifier';

export const register = (game: Game): void => {
  game.classes.register(AgeOfScience);

  game.rules.register(
    ...action(game),
    ...build(game),
    ...defeated(game),
    ...playerTurnStart(game),
    ...researchComplete(game),
    ...yieldModifier(game)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
