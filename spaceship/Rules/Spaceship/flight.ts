import Active from '@civ-clone/core-spaceship/Rules/Active';
import Built from '@civ-clone/core-spaceship/Rules/Built';
import ChanceOfSuccess from '@civ-clone/core-spaceship/Rules/ChanceOfSuccess';
import ChooseSlot from '@civ-clone/core-spaceship/Rules/ChooseSlot';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import FlightTime from '@civ-clone/core-spaceship/Rules/FlightTime';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import Landed from '@civ-clone/core-spaceship/Rules/Landed';
import Launchable from '@civ-clone/core-spaceship/Rules/Launchable';
import Layout from '@civ-clone/core-spaceship/Layout';
import Lost from '@civ-clone/core-spaceship/Rules/Lost';
import Part from '@civ-clone/core-spaceship/Part';
import Slot from '@civ-clone/core-spaceship/Slot';
import Spaceship from '@civ-clone/core-spaceship/Spaceship';
import { isComplete } from '../../lib/ship';

const slotFor = (part: Part, layout: Layout): Slot | undefined =>
  layout.slots().find((slot) => slot.empty() && slot.accepts(part));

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
export const getRules = ({ engine }: Pick<Game, 'engine'>): FlightRule[] => [
  new Active(
    'civ3-spaceship:spaceship/active',
    new Effect((slot: Slot): boolean => slot.part() !== null)
  ),
  new ChooseSlot(
    'civ3-spaceship:spaceship/choose-slot',
    new Criterion(
      (part: Part, layout: Layout): boolean =>
        slotFor(part, layout) !== undefined
    ),
    new Effect((part: Part, layout: Layout): Slot => slotFor(part, layout)!)
  ),
  new Launchable(
    'civ3-spaceship:spaceship/launchable',
    new Effect((spaceship: Spaceship): boolean => isComplete(spaceship))
  ),
  new ChanceOfSuccess(
    'civ3-spaceship:spaceship/chance-of-success',
    new Effect((spaceship: Spaceship): number =>
      isComplete(spaceship) ? 1 : 0
    )
  ),
  new FlightTime(
    'civ3-spaceship:spaceship/flight-time',
    new Effect((): number => 0)
  ),
  new Built(
    'civ3-spaceship:spaceship/built/emit',
    new Effect((part: Part, spaceship: Spaceship): void => {
      engine.emit('player:spaceship:part-built', spaceship.player());
    })
  ),
  // Told of before the game ends for it.
  new Landed(
    'civ3-spaceship:spaceship/landed/emit',
    new High(),
    new Effect((spaceship: Spaceship): void => {
      engine.emit('player:spaceship:landed', spaceship.player());
    })
  ),
  new Lost(
    'civ3-spaceship:spaceship/lost/emit',
    new Effect((spaceship: Spaceship): void => {
      engine.emit(
        'player:spaceship:lost',
        spaceship.player(),
        spaceship.launched() !== false
      );
    })
  ),
];

export default getRules;
