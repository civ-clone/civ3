import { Game, defaultGame } from '@civ-clone/core-game';
import playerScore from './Rules/Player/score';

export const register = (game: Game): void =>
  game.rules.register(...playerScore(game));

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
