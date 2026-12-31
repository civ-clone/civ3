import { ELITE, rankOf } from '../../unit/lib/rank';
import { allBuildings, playerHas } from '../../city-improvement/lib/buildings';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import hasCivilizationTrait from '../../civilization/lib/hasCivilizationTrait';

/** How often an elite unit's win makes a military leader, attacking and defending, and with the Wonder that helps. */
export const MILITARY = { attacking: 1 / 16, defending: 1 / 32 };
export const MILITARY_WITH_EPIC = { attacking: 1 / 12, defending: 1 / 24 };

/** How often being the first in the world to learn an advance makes a scientific one, and for the Scientific. */
export const SCIENTIFIC = 0.03;
export const SCIENTIFIC_WITH_TRAIT = 0.05;

const epics = allBuildings.filter(({ moreLeaders }) => moreLeaders);

export const militaryLeaderChance = (
  winner: Unit,
  attacking: boolean,
  game: Pick<Game, 'cityImprovements' | 'playerResearch' | 'unitImprovements'>
): number =>
  rankOf(winner, game) < ELITE
    ? 0
    : (epics.some((entry) => playerHas(winner.player(), entry, game) !== null)
        ? MILITARY_WITH_EPIC
        : MILITARY)[attacking ? 'attacking' : 'defending'];

export const scientificLeaderChance = (player: Player): number =>
  hasCivilizationTrait(player, 'scientific')
    ? SCIENTIFIC_WITH_TRAIT
    : SCIENTIFIC;
