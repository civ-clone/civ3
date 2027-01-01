import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { resourceTable } from '../resourceTable';

/** Whether `player` can make out `resource`, a resource's class: they have the advance that shows it, if it needs one. */
export const knowsOf = (
  player: Player,
  resource: unknown,
  { playerResearch }: Pick<Game, 'playerResearch'>
): boolean => {
  const revealedBy = resourceTable.find(
    (entry) => entry.resource === resource
  )?.revealedBy;

  return (
    revealedBy === undefined ||
    playerResearch.getByPlayer(player).completed(revealedBy)
  );
};

export default knowsOf;
