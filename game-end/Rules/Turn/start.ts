import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  GameResultRegistry,
  instance as gameResultRegistryInstance,
} from '@civ-clone/core-turn-based-game/GameResultRegistry';
import { RETIREMENT_WARNING_YEARS, END_YEAR } from '../../lib/scoring';
import { Year, instance as yearInstance } from '@civ-clone/core-game-year/Year';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import { yearCrossed } from '@civ-clone/base-game-end/lib/year';

export const getRules = (
  gameResultRegistry: GameResultRegistry = gameResultRegistryInstance,
  year: Year = yearInstance,
  engine: Engine = engineInstance
): Start[] => [
  // Once, on the turn the year comes this near the end.
  new Start(
    'civ3-game-end:turn/start/retirement-warning',
    new Criterion((): boolean => gameResultRegistry.get() === null),
    new Criterion((turn: Turn): boolean => {
      const warningYear = END_YEAR - RETIREMENT_WARNING_YEARS;

      return yearCrossed(year, turn.value(), warningYear);
    }),
    new Effect((): void => {
      engine.emit('game:retirement-warning', END_YEAR);
    })
  ),
];

export default getRules;
