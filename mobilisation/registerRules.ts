import { Game, defaultGame } from '@civ-clone/core-game';
import Mobilisation from './Mobilisation';
import build from './Rules/City/build';
import created from './Rules/Interaction/created';
import playerAction from './Rules/Player/action';
import playerDefeated from './Rules/Player/defeated';
import tileYield from './Rules/City/tile-yield';

export const register = (game: Game): void => {
  game.classes.register(Mobilisation);

  game.rules.register(
    ...build(game),
    ...created(game),
    ...playerAction(game),
    ...playerDefeated(game),
    ...tileYield(game)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
