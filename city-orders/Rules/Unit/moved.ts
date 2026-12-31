import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import { Disband } from '../../../unit/Actions';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
import { giveShields } from '../../lib/given';

/** A unit disbanded in a city adds what its order says to what the city builds. */
export const getRules = (
  game: Pick<Game, 'cities' | 'cityBuilds'>
): Moved[] => [
  new Moved(
    'civ3-city-orders:unit/moved/disband-production',
    new Criterion(
      (unit: Unit, action: Action): boolean =>
        action instanceof Disband &&
        action.production() !== null &&
        game.cities.getByTile(action.from()) !== null
    ),
    new Effect((unit: Unit, action: Action): void =>
      giveShields(
        game.cities.getByTile(action.from())!,
        (action as Disband).production()!,
        'Disband',
        game
      )
    )
  ),
];

export default getRules;
