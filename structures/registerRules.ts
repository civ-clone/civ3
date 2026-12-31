import { Airfield, Outpost, RadarTower } from './Structures';
import { Game, defaultGame } from '@civ-clone/core-game';
import action from './Rules/Unit/action';
import putUp from './Rules/Structure/putUp';
import lost from './Rules/TileImprovement/lost';
import moved from './Rules/Unit/moved';
import turnEnd from './Rules/Turn/end';

export const register = (game: Game): void => {
  game.classes.register(Airfield, Outpost, RadarTower);
  game.rules.register(
    ...action(game),
    ...putUp(game),
    ...lost(game),
    ...moved(game),
    ...turnEnd(game)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
