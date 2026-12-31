import { BordersGame, drawBorders } from '../../lib/borders';
import Effect from '@civ-clone/core-rule/Effect';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';

/** Borders move once a turn, by the culture every city has gathered. */
export const getRules = (game: BordersGame): Start[] => [
  new Start(
    'civ3-culture:turn/start/borders',
    new Effect((): void => drawBorders(game))
  ),
];

export default getRules;
