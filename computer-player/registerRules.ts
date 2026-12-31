import { Game, defaultGame } from '@civ-clone/core-game';
import Bombardment from './Strategies/Bombardment';
import Leaders from './Strategies/Leaders';
import bombardment from './Rules/Player/bombardment';
import emergency from './Rules/Player/emergency';
import patrols from './Rules/Player/patrols';
import playerSettling from './Rules/Player/settling';

export const register = (game: Game): void => {
  game.rules.register(
    ...playerSettling(game),
    ...bombardment(),
    ...emergency(game),
    ...patrols(game)
  );
  game.strategies.register(new Bombardment(game), new Leaders(game));
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
