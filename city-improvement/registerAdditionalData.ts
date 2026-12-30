import { Game, defaultGame } from '@civ-clone/core-game';
import growthLimit from './AdditionalData/growthLimit';
import pollution from './AdditionalData/pollution';

export const register = (game: Game): void =>
  game.additionalData.register(...growthLimit(game), ...pollution(game));

// Imported for this side effect, as `registerRules` is.
register(defaultGame);

export default register;
