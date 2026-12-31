import { Game } from '@civ-clone/core-game';
import Part from '@civ-clone/core-spaceship/Part';
import Player from '@civ-clone/core-player/Player';
import Spaceship from '@civ-clone/core-spaceship/Spaceship';
export type ShipGame = Pick<Game, 'rules' | 'spaceships' | 'turn' | 'year'>;
/** The ship `player` is building, begun if there is none. */
export declare const shipFor: (player: Player, game: ShipGame) => Spaceship;
export declare const hasPart: (
  spaceship: Spaceship | null,
  PartType: typeof Part
) => boolean;
export declare const isComplete: (spaceship: Spaceship) => boolean;
