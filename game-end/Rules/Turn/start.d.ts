import { Engine } from '@civ-clone/core-engine/Engine';
import { GameResultRegistry } from '@civ-clone/core-turn-based-game/GameResultRegistry';
import { Year } from '@civ-clone/core-game-year/Year';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
export declare const getRules: (
  gameResultRegistry?: GameResultRegistry,
  year?: Year,
  engine?: Engine
) => Start[];
export default getRules;
