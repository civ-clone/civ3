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

export const mood = (dependencies: Dependencies, player: Player): number =>
  roundedPlayerPlace(dependencies.traitRegistry, player, AggressionScale);

export const republican = (
  dependencies: Dependencies,
  player: Player
): boolean => governedBy(dependencies, player, Republic, Democracy);

export const ranking = (dependencies: Dependencies, player: Player): number =>
  rankFromTop(dependencies, player, 7);
