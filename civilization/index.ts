import { Game, defaultGame } from '@civ-clone/core-game';
import registerAttributes from './registerAttributes';
import registerCityNames from './registerCityNames';
import registerCivilizations from './registerCivilizations';
import registerLeaders from './registerLeaders';
import registerPersonality from './registerPersonality';
import registerTraits from './registerTraits';

/**
 * Civilization III's civilizations, leaders, traits and city names, and the leaders' personality rules, into `game`'s own
 *  registries.
 */
export const register = (game: Game): void => {
  registerAttributes(game.attributes);
  registerCityNames(game.cityNames);
  registerCivilizations(game.civilizations);
  registerLeaders(game.leaders);
  registerTraits(game.traits);
  registerPersonality(game);
};

// The plugin loader imports this for its side effects. Until it passes a `Game` of its own, everything goes into the
//  default game's, as the rest of Civ1's rules do.
register(defaultGame);

export default register;
