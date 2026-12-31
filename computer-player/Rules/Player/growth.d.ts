import AdvanceGrade from '@civ-clone/base-leader-personality/Rules/Player/AdvanceGrade';
import { Build } from '@civ-clone/core-city-build/Rules/Build';
import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import ScienceRateWanted from '@civ-clone/base-strategy-ai/Rules/ScienceRateWanted';
/** Nobody starts a Wonder with fewer cities than this, before this turn. */
export declare const CITIES_FOR_WONDERS = 6;
export declare const WONDERS_ANYWAY = 100;
/** How much keener a player still under Despotism is on what leads it to another government. */
export declare const KEEN = 12;
/** What it keeps back for each city, where gold buys nothing. */
export declare const RESERVE = 30;
export declare const RESERVE_PER_CITY = 5;
/** All `player` pays in a turn for buildings and units, which with no tax comes out of what they have. */
export declare const upkeepOf: (player: Player, game: Game) => number;
export declare const getRules: (
  game: Game
) => (AdvanceGrade | Build | BuildWeight | ScienceRateWanted)[];
export default getRules;
