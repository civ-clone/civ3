import CanEnter from '@civ-clone/core-unit/Rules/CanEnter';
import { Game } from '@civ-clone/core-game';
/** What goes on wheels keeps off mountains, jungle, marsh and volcanoes, but for by road. */
export declare const getRules: ({
  cities,
  tileImprovements,
}: Pick<Game, 'cities' | 'tileImprovements'>) => CanEnter[];
export default getRules;
