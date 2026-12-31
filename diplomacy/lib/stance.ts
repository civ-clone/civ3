import {
  Stance,
  StanceNumbers,
  stance as baseStance,
} from '@civ-clone/base-diplomacy/lib/stance';
import Dependencies from './Dependencies';
import Player from '@civ-clone/core-player/Player';
import readers from './readers';

export type { Stance } from '@civ-clone/base-diplomacy/lib/stance';

export const stanceNumbers: StanceNumbers = {
  fearWeight: (level: number): number => (level === 0 ? 4 : 2),
  ultimatumTurn: 200,
  ultimatumCities: 4,
  topRanking: 7,
  nuclearTribute: 100,
  nuclearFear: 4,
  tributeDivisor: 32,
  tributeUnit: 50,
  tributeUnits: 20,
};

export const stance = (
  dependencies: Dependencies,
  player: Player,
  other: Player,
  random: (() => number) | null = null,
  changeGovernment: ((player: Player) => void) | null = null
): Stance =>
  baseStance(
    dependencies,
    readers(dependencies, other),
    stanceNumbers,
    player,
    other,
    random,
    changeGovernment
  );

export default stance;
