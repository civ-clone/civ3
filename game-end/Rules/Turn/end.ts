import {
  GameResultRegistry,
  instance as gameResultRegistryInstance,
} from '@civ-clone/core-turn-based-game/GameResultRegistry';
import {
  PlayerRegistry,
  instance as playerRegistryInstance,
} from '@civ-clone/core-player/PlayerRegistry';
import {
  PlayerWorldRegistry,
  instance as playerWorldRegistryInstance,
} from '@civ-clone/core-player-world/PlayerWorldRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import { Year, instance as yearInstance } from '@civ-clone/core-game-year/Year';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import endGame from '@civ-clone/core-turn-based-game/lib/endGame';
import { conqueror, isConquest } from '@civ-clone/base-game-end/lib/conquest';
import { END_YEAR } from '../../lib/scoring';
import { yearReached } from '@civ-clone/base-game-end/lib/year';

/** The endings looked for once every player has moved. The first to apply ends the game, and none applies after it. */
export const getRules = (
  playerRegistry: PlayerRegistry = playerRegistryInstance,
  playerWorldRegistry: PlayerWorldRegistry = playerWorldRegistryInstance,
  gameResultRegistry: GameResultRegistry = gameResultRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  year: Year = yearInstance
): End[] => [
  // One civilization is left of several, whoever destroyed the rest. The barbarians don't count.
  new End(
    'civ3-game-end:turn/end/conquest',
    new Criterion((): boolean =>
      isConquest(playerRegistry, playerWorldRegistry, ruleRegistry)
    ),
    new Effect((turn: Turn): void => {
      endGame(
        'conquest',
        conqueror(playerRegistry, ruleRegistry),
        gameResultRegistry,
        ruleRegistry,
        turn
      );
    })
  ),

  // The final year has come: the dynasty ends, and no one wins.
  new End(
    'civ3-game-end:turn/end/date',
    new Criterion((turn: Turn): boolean =>
      yearReached(year, turn.value(), END_YEAR)
    ),
    new Effect((turn: Turn): void => {
      endGame('date', null, gameResultRegistry, ruleRegistry, turn);
    })
  ),
];

export default getRules;
