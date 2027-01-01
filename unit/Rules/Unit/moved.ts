import {
  Attack,
  Disembark,
  Move,
  SneakAttack,
} from '@civ-clone/library-unit/Actions';
import {
  isLandUnitAtSea,
  restow,
} from '@civ-clone/base-unit-orders/sleepAboard';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import Unit from '@civ-clone/core-unit/Unit';
import breakPeace from '../../lib/breakPeace';
import movedRules from '@civ-clone/base-unit-lifecycle/lib/movedRules';

/** What follows from a move, as in any of the games (`base-unit-lifecycle`). A ship is lost at sea as its turn ends. */
export const getRules = (
  game: Pick<
    Game,
    | 'cities'
    | 'engine'
    | 'interactions'
    | 'rng'
    | 'rules'
    | 'transports'
    | 'units'
  >
): Moved[] =>
  movedRules(
    'civ3-unit',
    {
      cityRegistry: game.cities,
      engine: game.engine,
      interactionRegistry: game.interactions,
      randomNumberGenerator: game.rng,
      ruleRegistry: game.rules,
      transportRegistry: game.transports,
      unitRegistry: game.units,
    },
    {
      Move,
      Disembark,
      attacks: [Attack, SneakAttack],
      breakPeace: (unit, action): void =>
        breakPeace(unit, action, game.interactions, game.rules),
      // One woken aboard sleeps again as the ship sails on, so it isn't asked for orders until it's picked out again.
      carried: (cargo: Unit): void => {
        if (
          isLandUnitAtSea(cargo) &&
          game.transports.hasUnit(cargo) &&
          !(cargo.busy() instanceof Stowed)
        ) {
          restow(cargo);
        }
      },
    }
  );

export default getRules;
