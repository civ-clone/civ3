import { Game, defaultGame } from '@civ-clone/core-game';
import SmokingVolcano from './SmokingVolcano';
import turnEnd from './Rules/Turn/end';

export const register = (game: Game): void => {
  game.classes.register(SmokingVolcano);
  game.rules.register(...turnEnd(game));
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
