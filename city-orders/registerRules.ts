import { Game, defaultGame } from '@civ-clone/core-game';
import ClearedForest from './ClearedForest';
import cityCaptured from './Rules/City/captured';
import cityYield from './Rules/City/yield';
import productionChanged from './Rules/City/production-changed';
import playerAction from './Rules/Player/action';
import playerTurnStart from './Rules/Player/turn-start';
import strainRules from '@civ-clone/base-city-strain/strainRules';
import terrainChanged from './Rules/Tile/terrain-changed';
import unitMoved from './Rules/Unit/moved';

export const register = (game: Game): void => {
  game.classes.register(ClearedForest);

  game.rules.register(
    ...cityCaptured(game),
    ...strainRules('civ3-city-orders', game),
    ...cityYield(game),
    ...productionChanged(game),
    ...playerAction(game),
    ...playerTurnStart(game),
    ...terrainChanged(game),
    ...unitMoved(game)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
