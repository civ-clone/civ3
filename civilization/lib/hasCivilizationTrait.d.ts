import { CivilizationTrait } from '../civilizationTable';
import Player from '@civ-clone/core-player/Player';
/** Whether `player`'s civilization is good at `trait`: never one the rules weren't told of. A player has to have one. */
export declare const hasCivilizationTrait: (
  player: Pick<Player, 'civilization'>,
  trait: CivilizationTrait
) => boolean;
export default hasCivilizationTrait;
