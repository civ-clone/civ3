import Captured from '@civ-clone/core-city/Rules/Captured';
import { Game } from '@civ-clone/core-game';
import Lost from '@civ-clone/core-city/Rules/Lost';
import { NewCapitalGame } from '../../../city-improvement/lib/newCapital';
export type CapitalGame = NewCapitalGame &
  Pick<Game, 'cityImprovements' | 'engine' | 'rules'>;
/** A civilization that loses its capital rules from another, where a Palace stands at once, for nothing. */
export declare const getRules: (game: CapitalGame) => (Captured | Lost)[];
export default getRules;
