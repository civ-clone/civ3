import { Game, defaultGame } from '@civ-clone/core-game';
import ToldToLeave from './Records/ToldToLeave';
import mayEnterLand from './Rules/Unit/may-enter-land';
import playerAction from './Rules/Player/action';
import playerTurnStart from './Rules/Player/turn-start';

export const register = (game: Game): void => {
  game.classes.register(ToldToLeave);

  game.rules.register(
    ...mayEnterLand(game),
    ...playerAction(game),
    ...playerTurnStart(game)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
