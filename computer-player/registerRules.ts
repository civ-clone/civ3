import { Game, defaultGame } from '@civ-clone/core-game';
import Bombardment from './Strategies/Bombardment';
import bombardment from './Rules/Player/bombardment';
import playerSettling from './Rules/Player/settling';

export const register = (game: Game): void => {
  game.rules.register(...playerSettling(game), ...bombardment());
  game.strategies.register(new Bombardment(game));
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
