import { Game, defaultGame } from '@civ-clone/core-game';
import Elections from './Elections';
import cityCaptured from './Rules/City/captured';
import gameOver from './Rules/GameOver/game-over';
import playerDefeated from './Rules/Player/defeated';
import spaceshipLanded from './Rules/Spaceship/landed';
import playerTurnStart from './Rules/Player/turn-start';
import Vote from './Vote';
import turnEnd from './Rules/Turn/end';
import turnStart from './Rules/Turn/start';

export const register = (game: Game): void => {
  game.classes.register(Elections);
  game.classes.register(Vote);

  game.rules.register(
    ...cityCaptured(game),
    ...gameOver(game.clients, game.engine),
    ...playerDefeated(
      game.clients,
      game.gameResult,
      game.rules,
      game.turn,
      game.players
    ),
    ...spaceshipLanded(game.gameResult, game.rules, game.turn),
    ...turnEnd(game),
    ...turnStart(game.gameResult, game.year, game.engine),
    ...playerTurnStart(game)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
