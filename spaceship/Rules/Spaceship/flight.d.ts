import Active from '@civ-clone/core-spaceship/Rules/Active';
import Built from '@civ-clone/core-spaceship/Rules/Built';
import ChanceOfSuccess from '@civ-clone/core-spaceship/Rules/ChanceOfSuccess';
import ChooseSlot from '@civ-clone/core-spaceship/Rules/ChooseSlot';
import FlightTime from '@civ-clone/core-spaceship/Rules/FlightTime';
import { Game } from '@civ-clone/core-game';
import Landed from '@civ-clone/core-spaceship/Rules/Landed';
import Launchable from '@civ-clone/core-spaceship/Rules/Launchable';
import Lost from '@civ-clone/core-spaceship/Rules/Lost';
type FlightRule =
  | Active
  | Built
  | ChanceOfSuccess
  | ChooseSlot
  | FlightTime
  | Landed
  | Launchable
  | Lost;
/** Every part counts, the ship flies only with all of them, and then nothing can stop it: it is there at once. */
export declare const getRules: ({
  engine,
}: Pick<Game, 'engine'>) => FlightRule[];
export default getRules;
