import { Game, defaultGame } from '@civ-clone/core-game';
import cityTileYield from './Rules/City/tile-yield';
import cityWonders from './Rules/City/wonders';
import { goldenAgeLength } from '@civ-clone/base-golden-age/styles';
import { registerGoldenAges } from '@civ-clone/base-golden-age/goldenAge';
import unitVictory from './Rules/Unit/defeated';

/** How many turns a golden age lasts. */
export const GOLDEN_AGE_TURNS = 20;

export const register = (game: Game): void => {
  registerGoldenAges(game, { prefix: 'civ3-golden-age' });

  game.rules.register(
    ...goldenAgeLength(GOLDEN_AGE_TURNS, { prefix: 'civ3-golden-age' }),
    ...cityTileYield(game),
    ...cityWonders(game),
    ...unitVictory(game)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
