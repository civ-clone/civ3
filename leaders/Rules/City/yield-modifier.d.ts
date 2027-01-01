import { Game } from '@civ-clone/core-game';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
/** An age of science adds to the research of every city, of what it made before its buildings added theirs. */
export declare const getRules: (
  game: Pick<Game, 'extension'>
) => YieldModifier[];
export default getRules;
