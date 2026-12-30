import BuildCost from '@civ-clone/core-city-build/Rules/BuildCost';
import BuildingHeld from '@civ-clone/core-city-build/Rules/BuildingHeld';
import { Game } from '@civ-clone/core-game';
import Hold from '@civ-clone/core-city-build/Rules/Hold';
/** How many shields Wealth turns into a gold, before and after its player learns Economics. */
export declare const WEALTH_SHIELDS = 4,
  WEALTH_SHIELDS_WITH_ECONOMICS = 2;
/** Wealth never completes: each turn's shields become gold, and what is left over is kept for the next. */
export declare const getRules: (
  game: Pick<Game, 'playerResearch' | 'playerTreasuries'>
) => (BuildCost | Hold | BuildingHeld)[];
export default getRules;
