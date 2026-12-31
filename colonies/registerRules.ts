import { Game, defaultGame } from '@civ-clone/core-game';
import Colony from './Colony';
import action from './Rules/Unit/action';
import turnEnd from './Rules/Turn/end';

export const register = (game: Game): void => {
  game.classes.register(Colony);
  game.rules.register(...action(game), ...turnEnd(game));
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
