import BuildingEntry from '../../../city-improvement/BuildingEntry';
import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** Kept in the save for each Wonder that makes units: the turn it last did. */
export declare const MADE_UNIT = 'civ3-wonder:made-unit';
/** The most Wall Street earns in a turn. */
export declare const MOST_INTEREST = 50;
/** What the Wonders in `table` do each turn: make units, and earn on the treasury. */
export declare const getRules: (
  table: BuildingEntry[],
  game: Game
) => TurnStart[];
export default getRules;
