import Captured from '@civ-clone/core-city/Rules/Captured';
import { Game } from '@civ-clone/core-game';
import Lost from '@civ-clone/core-city/Rules/Lost';
export type CapitalGame = Pick<
  Game,
  'cities' | 'cityGrowth' | 'cityImprovements' | 'rules'
>;
/** A civilization that loses its capital rules from its largest city left, where a Palace stands at once. */
export declare const getRules: (game: CapitalGame) => (Captured | Lost)[];
export default getRules;
