import '@civ-clone/base-deal-term-resource/registerRules';
import { Game, defaultGame } from '@civ-clone/core-game';
import lending from './lib/lending';
import { lendingRules } from '@civ-clone/base-deal-term-resource/lendingRules';

export const register = (game: Game): void => {
  game.rules.register(...lendingRules('civ3-resources', lending(game)));
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
