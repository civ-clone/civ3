import { Game } from '@civ-clone/core-game';
import OnePartLayout from '../OnePartLayout';
import Part from '@civ-clone/core-spaceship/Part';
import Player from '@civ-clone/core-player/Player';
import Spaceship from '@civ-clone/core-spaceship/Spaceship';
import partTable from '../partTable';

export type ShipGame = Pick<Game, 'rules' | 'spaceships' | 'turn' | 'year'>;

/** The ship `player` is building, begun if there is none. */
export const shipFor = (player: Player, game: ShipGame): Spaceship => {
  const existing = game.spaceships.getActiveByPlayer(player);

  if (existing !== null) {
    return existing;
  }

  const spaceship = new Spaceship(
    player,
    new OnePartLayout(game.rules),
    game.rules,
    game.turn,
    game.year
  );

  game.spaceships.register(spaceship);

  return spaceship;
};

export const hasPart = (
  spaceship: Spaceship | null,
  PartType: typeof Part
): boolean =>
  spaceship !== null &&
  spaceship.activeParts().some((part) => part instanceof PartType);

export const isComplete = (spaceship: Spaceship): boolean =>
  partTable.every(({ part }) => hasPart(spaceship, part));
