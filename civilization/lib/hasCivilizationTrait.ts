import { CivilizationTrait, civilizationEntry } from '../civilizationTable';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Player from '@civ-clone/core-player/Player';

/** Whether `player`'s civilization is good at `trait`: never one from another set, nor a player without one yet. */
export const hasCivilizationTrait = (
  player: Pick<Player, 'civilization'>,
  trait: CivilizationTrait
): boolean =>
  (
    civilizationEntry(
      player.civilization()?.constructor as typeof Civilization
    )?.traits ?? ([] as CivilizationTrait[])
  ).includes(trait);

export default hasCivilizationTrait;
