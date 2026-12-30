import { CivilizationTrait } from '../civilizationTable';
import Player from '@civ-clone/core-player/Player';
/** Whether `player`'s civilization is good at `trait`: never one from another set, nor a player without one yet. */
export declare const hasCivilizationTrait: (
  player: Pick<Player, 'civilization'>,
  trait: CivilizationTrait
) => boolean;
export default hasCivilizationTrait;
