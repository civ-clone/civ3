import { AggressionScale } from '@civ-clone/core-civilization/LeaderScale';
import { Democracy, Republic } from '../../government/Governments';
import {
  governedBy,
  rankFromTop,
  unitCount,
} from '@civ-clone/base-diplomacy/lib/standing';
import Dependencies from './Dependencies';
import Detonates from '@civ-clone/base-unit-trait-detonates/Detonates';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { civilizationEntry } from '../../civilization/civilizationTable';
import { roundedPlayerPlace } from '@civ-clone/base-leader-personality/lib/playerPlace';

export type { Presence } from '@civ-clone/base-diplomacy/lib/standing';
export {
  atPeace,
  atWar,
  cityCount,
  gold,
  haveMet,
  landMassesOf,
  power,
  presence,
  presenceOn,
  rankedFirst,
} from '@civ-clone/base-diplomacy/lib/standing';

export const nukes = (dependencies: Dependencies, player: Player): number =>
  unitCount(dependencies, player, (unit: Unit) => unit.hasTrait(Detonates));

/**
 * How ready `player`'s leader is to fight, from 2, the readiest, to -2: what the rules say of its civilization, or for one
 *  they don't list, or whose leader has been given a place of its own, that leader's.
 */
export const leadership = (
  dependencies: Pick<Dependencies, 'traitRegistry'>,
  player: Player
): number => {
  const listed = civilizationEntry(
      player.civilization()?.sourceClass()
    )?.aggression,
    place = roundedPlayerPlace(
      dependencies.traitRegistry,
      player,
      AggressionScale
    );

  return listed !== undefined && Math.sign(listed) === place
    ? listed
    : place * 2;
};

export const mood = (dependencies: Dependencies, player: Player): number =>
  roundedPlayerPlace(dependencies.traitRegistry, player, AggressionScale);

export const republican = (
  dependencies: Dependencies,
  player: Player
): boolean => governedBy(dependencies, player, Republic, Democracy);

export const ranking = (dependencies: Dependencies, player: Player): number =>
  rankFromTop(dependencies, player, 7);
