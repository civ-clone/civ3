import { Game, defaultGame } from '@civ-clone/core-game';
import playerRules from '@civ-clone/base-player/lib/playerRules';
import playerSpawn from './Rules/Player/spawn';
import worldBuilt from './Rules/World/built';

export const register = (game: Game): void =>
  game.rules.register(
    ...playerRules('civ3-player', game),
    ...playerSpawn(game),
    ...worldBuilt(
      game.civilizations,
      game.clients,
      game.engine,
      game.players,
      game.playerWorlds,
      game.rules,
      game.leaders,
      game.attributes,
      game.cityNames,
      game.traits
    )
  );

// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
register(defaultGame);

export default register;
