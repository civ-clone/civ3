import { Game, defaultGame } from '@civ-clone/core-game';
import buildCost from './Rules/City/build-cost';

export const register = (game: Game): void =>
  game.rules.register(...buildCost(game.difficulty, game.clients));

register(defaultGame);

export default register;
