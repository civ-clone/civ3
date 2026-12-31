import { Game, defaultGame } from '@civ-clone/core-game';
import WarWeariness from './WarWeariness';
import cityYield from './Rules/City/yield';
import playerPoints from './Rules/Player/points';
import playerTurnStart from './Rules/Player/turn-start';

export const register = (game: Game): void => {
  game.classes.register(WarWeariness);

  game.rules.register(
    ...cityYield(game),
    ...playerPoints(game),
    ...playerTurnStart(game)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
