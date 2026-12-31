import { Game, defaultGame } from '@civ-clone/core-game';
import cityCaptured from './Rules/City/captured';
import cityCelebrateLeader from './Rules/City/celebrate-leader';
import cityCivilDisorder from './Rules/City/civil-disorder';
import cityCost from './Rules/City/cost';
import cityDestroyed from './Rules/City/destroyed';
import cityYield from './Rules/City/yield';
import playerAction from './Rules/Player/action';
import playerTurnStart from './Rules/Player/turn-start';

export const register = (game: Game): void =>
  game.rules.register(
    ...cityCelebrateLeader(game),
    ...cityYield(game),
    ...cityCivilDisorder(game),
    ...cityCost(game),
    ...cityCaptured(game),
    ...cityDestroyed(game.pendingEffects),
    ...playerAction(game.cities, game.pendingEffects),
    ...playerTurnStart(game)
  );

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
