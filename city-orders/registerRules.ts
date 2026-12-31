import { Game, defaultGame } from '@civ-clone/core-game';
import CityStrain from './CityStrain';
import ClearedForest from './ClearedForest';
import cityCaptured from './Rules/City/captured';
import cityLost from './Rules/City/lost';
import cityYield from './Rules/City/yield';
import productionChanged from './Rules/City/production-changed';
import playerAction from './Rules/Player/action';
import playerTurnStart from './Rules/Player/turn-start';
import terrainChanged from './Rules/Tile/terrain-changed';
import unitMoved from './Rules/Unit/moved';

export const register = (game: Game): void => {
  game.classes.register(CityStrain, ClearedForest);

  game.rules.register(
    ...cityCaptured(game),
    ...cityLost(game),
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
