import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import { Game } from '@civ-clone/core-game';
/** A peace that ends a war with anybody, whoever else is still fought, ends it. The one civilizations meet in doesn't. */
export declare const getRules: (
  game: Pick<Game, 'engine' | 'extension' | 'interactions'>
) => Created[];
export default getRules;
