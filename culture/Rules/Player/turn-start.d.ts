import { FlipsGame } from '../../lib/flips';
import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
export type TurnStartGame = FlipsGame &
  Pick<
    Game,
    'cityGrowth' | 'engine' | 'playerGovernments' | 'rng' | 'rules' | 'turn'
  >;
/** Each turn: some who resist give up, some foreigners take their city's nationality, and a city may go over to a rival. */
export declare const getRules: (game: TurnStartGame) => TurnStart[];
export default getRules;
