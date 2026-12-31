import Captured from '@civ-clone/core-city/Rules/Captured';
import { Game } from '@civ-clone/core-game';
export type CapitalGame = Pick<
  Game,
  'cities' | 'cityGrowth' | 'cityImprovements' | 'rules'
>;
/** A civilization that loses its capital rules from its largest city left, where a Palace stands at once. */
export declare const getRules: (game: CapitalGame) => Captured[];
export default getRules;
