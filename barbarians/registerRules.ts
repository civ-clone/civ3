import { Game, defaultGame } from '@civ-clone/core-game';
import cityBuild from './Rules/City/build';
import cityCaptured from './Rules/City/captured';
import combat from './Rules/Unit/combat';
import goodyHutBarbarians from './Rules/GoodyHut/barbarians';
import turnStart from './Rules/Turn/start';
import unitMoved from './Rules/Unit/moved';

export const register = (game: Game): void =>
  game.rules.register(
    ...cityBuild(game.playerResearch),
    ...cityCaptured(),
    ...combat(game),
    ...goodyHutBarbarians(game),
    ...turnStart(game),
    ...unitMoved(game)
  );

// The plugin loader imports each package for this side effect, as it does `registerRules` elsewhere.
register(defaultGame);

export default register;
