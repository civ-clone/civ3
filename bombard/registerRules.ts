import { Game, defaultGame } from '@civ-clone/core-game';
import action from './Rules/Unit/action';
import bombarded from './Rules/Unit/bombarded';
import canEnter from './Rules/Unit/canEnter';

export const register = (game: Game): void =>
  game.rules.register(...action(game), ...bombarded(game), ...canEnter());

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
