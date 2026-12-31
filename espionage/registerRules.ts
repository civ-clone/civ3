import { Game, defaultGame } from '@civ-clone/core-game';
import Embassy from '@civ-clone/base-unit-action-establish-embassy/Embassy';
import PlantedSpy from './Records/PlantedSpy';
import SpiesWatchedFor from './Records/SpiesWatchedFor';
import playerAction from './Rules/Player/action';
import playerTurnStart from './Rules/Player/turn-start';

export const register = (game: Game): void => {
  game.classes.register(Embassy, PlantedSpy, SpiesWatchedFor);

  game.rules.register(...playerAction(game), ...playerTurnStart(game));
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
