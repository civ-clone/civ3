import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
/** How often an elite unit's win makes a military leader, attacking and defending, and with the Wonder that helps. */
export declare const MILITARY: {
  attacking: number;
  defending: number;
};
export declare const MILITARY_WITH_EPIC: {
  attacking: number;
  defending: number;
};
/** How often being the first in the world to learn an advance makes a scientific one, and for the Scientific. */
export declare const SCIENTIFIC = 0.03;
export declare const SCIENTIFIC_WITH_TRAIT = 0.05;
export declare const militaryLeaderChance: (
  winner: Unit,
  attacking: boolean,
  game: Pick<Game, 'cityImprovements' | 'playerResearch' | 'unitImprovements'>
) => number;
export declare const scientificLeaderChance: (player: Player) => number;
