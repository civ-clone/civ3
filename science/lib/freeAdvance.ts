import {
  CostOf,
  FreeAdvanceGame,
  learnFree as learnFreeAt,
} from '@civ-clone/base-science-free-advance/freeAdvance';
import Advance from '@civ-clone/core-science/Advance';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { advanceTable } from '../advanceTable';

export type { FreeAdvanceGame } from '@civ-clone/base-science-free-advance/freeAdvance';

const costs = new Map<typeof Advance, number>(
  advanceTable.map(({ advance, cost }) => [advance, cost])
);

/** What an advance costs, before anything else tells. */
export const costOf: CostOf = (advance) => costs.get(advance) ?? 0;

/** `research`'s player learns `count` advances for nothing: one by chance of those that `among` allows, or their choice. */
export const learnFree = (
  game: FreeAdvanceGame,
  research: PlayerResearch,
  count: number = 1,
  among: ((advance: typeof Advance) => boolean) | null = null
): void => learnFreeAt(game, research, costOf, { count, among });

export default learnFree;
