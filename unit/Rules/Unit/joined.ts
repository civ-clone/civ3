import Action from '@civ-clone/core-unit/Action';
import ActionRule from '@civ-clone/core-unit/Rules/Action';
import Tile from '@civ-clone/core-world/Tile';
import joinableCity from '@civ-clone/base-unit-action-join-city/joinableCity';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { JoinCity } from '../../Actions';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import { Settlers, Workers } from '../../Units';
import Unit from '@civ-clone/core-unit/Unit';
import growthLimit, {
  GrowthGame,
} from '../../../city-improvement/lib/growthLimit';

/** Workers may join a city too. Settlers are two people: `JoinCity` adds the first, and this the other, while the city has the room. */
export const getRules = (
  game: GrowthGame & Pick<Game, 'cities' | 'cityGrowth' | 'rules'>
): (ActionRule | Moved)[] => [
  // Settlers' own is with their founding of cities (`action.ts`).
  new ActionRule(
    'civ3-unit:unit/action/workers-join-city',
    new Criterion((unit: Unit): boolean => unit instanceof Workers),
    new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        to === from &&
        joinableCity(unit, from, game.cities, game.rules) !== null
    ),
    new Effect(
      (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
        new JoinCity(
          from,
          to,
          unit,
          joinableCity(unit, from, game.cities, game.rules)!,
          game.rules,
          game.cityGrowth
        )
    )
  ),

  new Moved(
    'civ3-unit:unit/moved/second-settler',
    new Criterion(
      (unit: Unit, action: Action): boolean =>
        unit instanceof Settlers && action instanceof JoinCity
    ),
    new Effect((unit: Unit, action: Action): void => {
      const city = game.cities.getByTile(action.from()),
        growth = city === null ? null : game.cityGrowth.getByCity(city);

      if (growth === null || growthLimit(growth, game) !== null) {
        return;
      }

      const stored = growth.progress().value();

      growth.grow();
      growth.progress().set(stored, 'join-city');
    })
  ),
];

export default getRules;
