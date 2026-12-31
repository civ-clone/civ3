import { BarbarianPlayerGame } from '../../lib/barbarianPlayer';
import Barbarians from '@civ-clone/base-goody-hut-barbarians/Rules/Barbarians';
import { Game } from '@civ-clone/core-game';
export type HordeGame = BarbarianPlayerGame & Pick<Game, 'cities' | 'units'>;
/** The barbarians a village holds, each on empty land beside it. */
export declare const getRules: (game: HordeGame) => Barbarians[];
export default getRules;
