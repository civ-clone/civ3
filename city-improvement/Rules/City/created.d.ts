import Created from '@civ-clone/core-city/Rules/Created';
import { Game } from '@civ-clone/core-game';
/** A player's first city has a Palace, and so has the first after losing every other. */
export declare const getRules: ({
  cityImprovements,
  rules,
}: Pick<Game, 'cityImprovements' | 'rules'>) => Created[];
export default getRules;
