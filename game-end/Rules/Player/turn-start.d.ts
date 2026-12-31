import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { VictoryGame } from '../../lib/victory';
/** A person is asked for their vote as their turn starts, and the United Nations' founder whether to hold one. */
export declare const getRules: (game: VictoryGame) => TurnStart[];
export default getRules;
