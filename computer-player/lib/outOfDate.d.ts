import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit`'s player has learnt to make what it upgrades to, whether or not they have the resources for it. */
export declare const isOutOfDate: (
  unit: Unit,
  { playerResearch }: Pick<Game, 'playerResearch'>
) => boolean;
export default isOutOfDate;
