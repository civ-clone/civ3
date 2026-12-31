import {
  LONG_WAR,
  STRONG_ENOUGH_TO_CARRY_ON,
  STRONG_ENOUGH_TO_START,
  peaceHolds,
  turnsAtWar,
} from './war';
import Dependencies from './Dependencies';
import Player from '@civ-clone/core-player/Player';
import { wouldGoToWar as baseWouldGoToWar } from '@civ-clone/base-diplomacy/lib/wouldGoToWar';
import { AttitudeLevel, attitudeLevel } from './attitude';
import { power } from './standing';
import readers from './readers';

/**
 * Whether computer player `player` would go to war with computer player `other`, or carry on with the one they are at.
 *  Where Civilization's would, but for this: it starts none with somebody it signed a peace with lately, nor with one it
 *  isn't stronger than, by more the better it likes them; and after `LONG_WAR` turns it has had enough
 *  of one it isn't winning easily.
 */
export const wouldGoToWar = (
  dependencies: Dependencies,
  player: Player,
  other: Player
): boolean => {
  const levelToward = (player: Player): AttitudeLevel =>
      attitudeLevel(dependencies.attitude?.(player, other) ?? 0),
    reading = readers(dependencies, other),
    lasted = turnsAtWar(dependencies, player, other),
    isStronger = (times: number): boolean =>
      power(dependencies, player) >= times * power(dependencies, other);

  if (
    lasted === null
      ? peaceHolds(dependencies, player, other) ||
        !isStronger(STRONG_ENOUGH_TO_START[levelToward(player)])
      : lasted >= LONG_WAR && !isStronger(STRONG_ENOUGH_TO_CARRY_ON)
  ) {
    return false;
  }

  return baseWouldGoToWar(dependencies, reading, 4, player, other);
};

export default wouldGoToWar;
