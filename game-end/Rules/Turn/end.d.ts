import { GameResultRegistry } from '@civ-clone/core-turn-based-game/GameResultRegistry';
import { PlayerRegistry } from '@civ-clone/core-player/PlayerRegistry';
import { PlayerWorldRegistry } from '@civ-clone/core-player-world/PlayerWorldRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { Year } from '@civ-clone/core-game-year/Year';
import End from '@civ-clone/core-turn-based-game/Rules/End';
/** The endings looked for once every player has moved. The first to apply ends the game, and none applies after it. */
export declare const getRules: (
  playerRegistry?: PlayerRegistry,
  playerWorldRegistry?: PlayerWorldRegistry,
  gameResultRegistry?: GameResultRegistry,
  ruleRegistry?: RuleRegistry,
  year?: Year
) => End[];
export default getRules;
