import { Game, defaultGame } from '@civ-clone/core-game';
import CityHeritage from './CityHeritage';
import Foreigners from './Foreigners';
import cityBuildings from './Rules/City/buildings';
import cityChanges from './Rules/City/changes';
import cityYield from './Rules/City/yield';
import cityYieldModifier from './Rules/City/yield-modifier';
import playerTurnStart from './Rules/Player/turn-start';
import turnStart from './Rules/Turn/start';

export const register = (game: Game): void => {
  game.classes.register(CityHeritage, Foreigners);

  game.rules.register(
    ...cityBuildings(game),
    ...cityChanges(game),
    ...cityYield(game),
    ...cityYieldModifier(game),
    ...playerTurnStart(game),
    ...turnStart(game)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
