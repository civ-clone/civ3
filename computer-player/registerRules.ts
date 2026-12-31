import { Game, defaultGame } from '@civ-clone/core-game';
import playerSettling from './Rules/Player/settling';

export const register = (game: Game): void =>
  game.rules.register(...playerSettling(game));

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
